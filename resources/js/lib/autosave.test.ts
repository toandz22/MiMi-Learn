import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createAutosave } from './autosave';

type Patch = { title?: string; games?: string[] };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createAutosave', () => {
    it('gom các thay đổi liên tiếp thành một lần gửi sau khi cô ngừng chạm', async () => {
        const send = vi.fn(async () => ({ ok: true }));
        const autosave = createAutosave<Patch>({ send, delayMs: 500 });

        autosave.queue({ title: 'A' });
        autosave.queue({ games: ['N1'] });
        autosave.queue({ title: 'AB' });
        expect(autosave.getStatus()).toBe('saving');
        expect(send).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(500);
        expect(send).toHaveBeenCalledTimes(1);
        expect(send).toHaveBeenCalledWith({ title: 'AB', games: ['N1'] });
        expect(autosave.getStatus()).toBe('saved');
    });

    it('flush gửi ngay, không chờ hết thời gian', async () => {
        const send = vi.fn(async () => ({}));
        const autosave = createAutosave<Patch>({ send, delayMs: 5000 });

        autosave.queue({ games: ['M6'] });
        await expect(autosave.flush()).resolves.toBe(true);
        expect(send).toHaveBeenCalledWith({ games: ['M6'] });
        // Hết thời gian chờ cũ không gửi lần hai.
        await vi.advanceTimersByTimeAsync(6000);
        expect(send).toHaveBeenCalledTimes(1);
    });

    it('đổi trong lúc đang gửi thì gửi tiếp sau đó, không chạy hai yêu cầu cùng lúc', async () => {
        const calls: Patch[] = [];
        let release: (() => void) | null = null;
        const send = vi.fn((patch: Patch) => {
            calls.push(patch);

            return new Promise<object>((resolve) => {
                release = () => resolve({});
            });
        });
        const autosave = createAutosave<Patch>({ send, delayMs: 100 });

        autosave.queue({ title: 'một' });
        await vi.advanceTimersByTimeAsync(100);
        expect(send).toHaveBeenCalledTimes(1);

        autosave.queue({ title: 'hai' });
        await vi.advanceTimersByTimeAsync(100); // hết hạn chờ nhưng yêu cầu đầu chưa xong
        expect(send).toHaveBeenCalledTimes(1);

        release!();
        await vi.advanceTimersByTimeAsync(0);
        expect(send).toHaveBeenCalledTimes(2);
        expect(calls[1]).toEqual({ title: 'hai' });
        release!();
        await vi.advanceTimersByTimeAsync(0);
        expect(autosave.getStatus()).toBe('saved');
    });

    it('lỗi mạng thì báo lỗi và giữ phần chưa lưu để gửi lại cùng phần mới', async () => {
        const send = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({});
        const autosave = createAutosave<Patch>({ send, delayMs: 100 });

        autosave.queue({ title: 'cũ', games: ['N1'] });
        await vi.advanceTimersByTimeAsync(100);
        expect(autosave.getStatus()).toBe('error');

        autosave.queue({ title: 'mới' });
        await vi.advanceTimersByTimeAsync(100);
        expect(send).toHaveBeenLastCalledWith({ title: 'mới', games: ['N1'] });
        expect(autosave.getStatus()).toBe('saved');
    });

    it('báo cho người nghe mỗi khi trạng thái đổi', async () => {
        const autosave = createAutosave<Patch>({ send: async () => ({}), delayMs: 100 });
        const seen: string[] = [];
        autosave.subscribe(() => seen.push(autosave.getStatus()));

        autosave.queue({ title: 'x' });
        await vi.advanceTimersByTimeAsync(100);
        expect(seen).toEqual(['saving', 'saved']);
    });
});
