import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type AttemptBody, createAnswerSync, createFetchSender, PENDING_STORAGE_KEY, type SendOutcome } from './answer-sync';

const ENDPOINT = '/play/tok/attempts/__KEY__';
const body = (n: number): AttemptBody => ({
    student_id: 1,
    finished: false,
    duration_sec: 0,
    answers: Array.from({ length: n }, (_, i) => ({ game: 'N1', word_id: i + 1, choices: [i + 1] })),
});

function memoryStorage() {
    const data = new Map<string, string>();

    return {
        data,
        getItem: (k: string) => data.get(k) ?? null,
        setItem: (k: string, v: string) => void data.set(k, v),
        removeItem: (k: string) => void data.delete(k),
    };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('hàng đợi gửi kết quả', () => {
    it('có mạng: gửi ngay tới đúng địa chỉ có khóa lượt chơi và xóa khỏi hàng đợi', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const storage = memoryStorage();
        const sync = createAnswerSync({ send, storage });

        sync.save('key-1', ENDPOINT, body(1));
        await vi.runAllTimersAsync();

        expect(send).toHaveBeenCalledTimes(1);
        expect(send).toHaveBeenCalledWith('/play/tok/attempts/key-1', body(1));
        expect(sync.hasPending()).toBe(false);
        expect(sync.getStatus()).toBe('idle');
        expect(storage.data.has(PENDING_STORAGE_KEY)).toBe(false);
    });

    it('mất mạng 10 giây: giữ lại, thử lại theo nhịp, rồi gửi được bản MỚI NHẤT đúng một lần', async () => {
        // Mạng chết trong 10 giây đầu rồi sống lại.
        let now = 0;
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>(async () => (now < 10_000 ? 'retry' : 'ok'));
        const storage = memoryStorage();
        const sync = createAnswerSync({ send, storage });

        sync.save('key-1', ENDPOINT, body(1));
        await vi.advanceTimersByTimeAsync(0);
        expect(sync.getStatus()).toBe('waiting');
        expect(sync.hasPending()).toBe(true);
        expect(storage.data.get(PENDING_STORAGE_KEY)).toContain('key-1'); // còn trong máy, tắt trang cũng không mất

        // Trong lúc mất mạng bé vẫn chơi tiếp: các lần lưu sau ghi đè bản chờ, không xếp thêm hàng.
        now = 3_000;
        await vi.advanceTimersByTimeAsync(3_000);
        sync.save('key-1', ENDPOINT, body(2));
        sync.save('key-1', ENDPOINT, body(3));
        expect(sync.hasPending()).toBe(true);

        now = 10_000;
        await vi.advanceTimersByTimeAsync(7_000);

        expect(sync.hasPending()).toBe(false);
        expect(sync.getStatus()).toBe('idle');
        expect(send).toHaveBeenLastCalledWith('/play/tok/attempts/key-1', body(3));
        expect(send.mock.calls.filter(([, b]) => b.answers.length === 3 && now >= 10_000)).toHaveLength(1);
        expect(storage.data.has(PENDING_STORAGE_KEY)).toBe(false);
    });

    it('khi có mạng lại (flush) thì gửi ngay, không chờ hết nhịp thử lại', async () => {
        let online = false;
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>(async () => (online ? 'ok' : 'retry'));
        const sync = createAnswerSync({ send, storage: null, backoffMs: [60_000] });

        sync.save('key-1', ENDPOINT, body(1));
        await vi.advanceTimersByTimeAsync(0);
        expect(sync.getStatus()).toBe('waiting');

        online = true;
        sync.flush();
        await vi.advanceTimersByTimeAsync(0);

        expect(sync.hasPending()).toBe(false);
    });

    it('tắt trang rồi mở lại: resume() gửi bù bản còn tồn trong localStorage', async () => {
        const storage = memoryStorage();
        const offline = createAnswerSync({ send: async () => 'retry', storage });
        offline.save('key-1', ENDPOINT, body(2));
        await vi.advanceTimersByTimeAsync(0);
        offline.dispose();

        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const reopened = createAnswerSync({ send, storage });
        reopened.resume();
        await vi.advanceTimersByTimeAsync(0);

        expect(send).toHaveBeenCalledWith('/play/tok/attempts/key-1', body(2));
        expect(reopened.hasPending()).toBe(false);
    });

    it('máy chủ từ chối hẳn (4xx): bỏ bản đó và báo rejected, không thử mãi', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('reject');
        const sync = createAnswerSync({ send, storage: null });

        sync.save('key-1', ENDPOINT, body(1));
        await vi.runAllTimersAsync();

        expect(send).toHaveBeenCalledTimes(1);
        expect(sync.hasPending()).toBe(false);
        expect(sync.getStatus()).toBe('rejected');
    });

    it('send ném lỗi (mất mạng) được coi là thử lại, không làm hỏng ván chơi', async () => {
        const send = vi
            .fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>()
            .mockRejectedValueOnce(new Error('Failed to fetch'))
            .mockResolvedValue('ok');
        const sync = createAnswerSync({ send, storage: null, backoffMs: [1000] });

        sync.save('key-1', ENDPOINT, body(1));
        await vi.advanceTimersByTimeAsync(1000);

        expect(send).toHaveBeenCalledTimes(2);
        expect(sync.hasPending()).toBe(false);
    });

    it('localStorage bị chặn hoặc hỏng không làm hỏng việc gửi', async () => {
        const storage = {
            getItem: () => '{không phải json',
            setItem: () => {
                throw new Error('QuotaExceeded');
            },
            removeItem: () => {
                throw new Error('blocked');
            },
        };
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const sync = createAnswerSync({ send, storage });

        sync.resume();
        sync.save('key-1', ENDPOINT, body(1));
        await vi.runAllTimersAsync();

        expect(send).toHaveBeenCalledTimes(1);
    });
});

describe('createFetchSender', () => {
    const originalFetch = globalThis.fetch;
    afterEach(() => {
        globalThis.fetch = originalFetch;
    });

    it.each([
        [200, 'ok'],
        [500, 'retry'],
        [503, 'retry'],
        [429, 'retry'],
        [422, 'reject'],
        [404, 'reject'],
        [409, 'reject'],
    ])('HTTP %i → %s', async (status, expected) => {
        globalThis.fetch = vi.fn().mockResolvedValue(new Response(null, { status }));

        await expect(createFetchSender()('/x', body(1))).resolves.toBe(expected);
    });

    it('lỗi mạng → retry; gửi PUT JSON, không kèm Referer', async () => {
        const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
        globalThis.fetch = fetchMock;

        await expect(createFetchSender()('/x', body(1))).resolves.toBe('retry');
        expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'PUT', referrerPolicy: 'no-referrer' });
    });
});
