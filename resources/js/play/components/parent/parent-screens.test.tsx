import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type AnswerSync, type AttemptBody, createAnswerSync, type SendOutcome } from '../../lib/answer-sync';
import { agreePrivacy, rememberKid } from '../../lib/kid-memory';
import { sha256Hex } from '../../lib/sha256';
import { type ParentResults, type PlayPayload, type PlayQuestion } from '../../types';
import { GameShell } from '../game-shell';

const ROSTER = {
    classroomName: 'Lớp Chồi Một',
    students: [
        { id: 3, name: 'An' },
        { id: 7, name: 'Bơ' },
        { id: 9, name: 'Cún' },
    ],
};

const RESULTS: ParentResults = {
    score: 2,
    total: 3,
    durationSec: 220,
    review: [{ wordId: 3, headword: 'fish', ipa: '/fɪʃ/', meaningVi: 'con cá', imageUrl: '/img/fish.webp' }],
};

function question(wordId: number, headword: string, meaning: string): PlayQuestion {
    const salt = `salt000000000${wordId}`;

    return {
        id: `N1:${wordId}`,
        game: 'N1',
        wordId,
        headword,
        ipa: '/x/',
        meaningVi: meaning,
        options: [1, 2].map((id) => ({ id, imageUrl: null, label: id === 1 ? 'con mèo' : 'con chó' })),
        salt,
        proof: sha256Hex(`${salt}:${wordId}`),
    };
}

const payload = (overrides: Partial<PlayPayload> = {}): PlayPayload => ({
    mode: 'play',
    title: 'Con vật quanh em',
    wordCount: 2,
    estimatedMinutes: 2,
    questions: [question(1, 'cat', 'con mèo'), question(2, 'dog', 'con chó')],
    assets: { images: [] },
    voice: { accent: 'en-GB', gender: 'female', rate: 'slow' },
    student: null,
    rosterEndpoint: '/play/tok/roster',
    studentEndpoint: '/play/tok/student',
    dueOn: '10/12/2026',
    attemptEndpoint: '/play/tok/attempts/__KEY__',
    parent: { enabled: true, resultsEndpoint: '/play/tok/results/__KEY__' },
    allowReplay: true,
    supportedGames: ['N1'],
    style: { default: 'mimi', current: 'mimi', allowed: ['mimi'], canChoose: false, saveEndpoint: null },
    ...overrides,
});

type Route = (url: string, init?: RequestInit) => Response | Promise<Response>;

function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

/** fetch giả: mỗi đường dẫn một hàm trả lời; ghi lại các lần gọi. */
function stubFetch(routes: Record<string, Route>) {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            calls.push({ url, init });
            const route = Object.entries(routes).find(([prefix]) => url.startsWith(prefix));

            return route ? route[1](url, init) : json({}, 404);
        }),
    );

    return calls;
}

const okRoster: Route = () => json(ROSTER);
const okStudent: Route = (_url, init) => {
    const body = JSON.parse(String(init?.body)) as { student_id: number };
    const student = ROSTER.students.find((s) => s.id === body.student_id)!;

    return json({ student, style: { default: 'mimi', current: 'mimi', allowed: ['mimi'], canChoose: false, saveEndpoint: '/play/tok/style' } });
};

beforeEach(() => {
    window.localStorage.clear();
    agreePrivacy(); // các ca dưới đây không xét thông báo quyền riêng tư (có ca riêng)
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const kidButton = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('F1: phụ huynh chọn tên con', () => {
    it('hiện tên lớp, tên bài, số từ, thời gian, hạn; danh sách bé là nút chọn, KHÔNG có ô gõ tên', async () => {
        stubFetch({ '/play/tok/roster': okRoster });
        render(<GameShell payload={payload()} />);

        await screen.findByTestId('kid-list');
        expect(screen.getByText('Bài tập từ cô giáo · Lớp Chồi Một')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Con vật quanh em' })).toBeInTheDocument();
        expect(screen.getByText('2 từ mới')).toBeInTheDocument();
        expect(screen.getByText('Khoảng 2 phút')).toBeInTheDocument();
        expect(screen.getByText('Hạn: 10/12/2026')).toBeInTheDocument();

        const list = screen.getByTestId('kid-list');
        expect(within(list).getAllByRole('button').map((b) => b.textContent)).toEqual(['AAn', 'BBơ', 'CCún']);
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(screen.getByText('Con tên gì ạ? Chạm vào tên của con nhé!')).toBeInTheDocument();
    });

    it('tên lớp chưa có chữ "Lớp" thì thêm vào đúng như canvas, đã có thì không lặp', async () => {
        stubFetch({ '/play/tok/roster': () => json({ ...ROSTER, classroomName: 'Chồi 1' }) });
        render(<GameShell payload={payload()} />);

        expect(await screen.findByText('Bài tập từ cô giáo · Lớp Chồi 1')).toBeInTheDocument();
    });

    it('chưa chọn thì nút bị khóa "Chọn tên con trước" và có dòng nhờ cô thêm bé; chọn rồi thì Mimi chào đúng tên', async () => {
        stubFetch({ '/play/tok/roster': okRoster });
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();
        await screen.findByTestId('kid-list');

        const next = screen.getByTestId('kid-next');
        expect(next).toBeDisabled();
        expect(next).toHaveTextContent('Chọn tên con trước');
        expect(screen.getByText('Không tìm thấy tên con? Nhờ cô thêm vào lớp.')).toBeInTheDocument();

        await user.click(kidButton('Bơ'));
        expect(kidButton('Bơ')).toHaveAttribute('aria-pressed', 'true');
        expect(kidButton('An')).toHaveAttribute('aria-pressed', 'false');
        expect(screen.getByText('Chào Bơ! Mimi sẵn sàng rồi!')).toBeInTheDocument();
        expect(screen.getByTestId('kid-next')).toBeEnabled();
        expect(screen.getByTestId('kid-next')).toHaveTextContent('Đưa cho con');
        expect(screen.getByText('Bấm nút rồi đưa điện thoại cho con. Nhớ bật tiếng nhé.')).toBeInTheDocument();
    });

    it('`Đưa cho con` báo máy chủ đúng id bé (không tên trong URL hay nội dung), nhớ bé trên máy, rồi sang F3 đúng tên', async () => {
        const calls = stubFetch({ '/play/tok/roster': okRoster, '/play/tok/student': okStudent });
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();
        await screen.findByTestId('kid-list');

        await user.click(kidButton('Bơ'));
        await user.click(screen.getByTestId('kid-next'));

        expect(await screen.findByRole('heading', { name: 'Sẵn sàng chưa, Bơ?' })).toBeInTheDocument();
        const post = calls.find((c) => c.init?.method === 'POST')!;
        expect(post.url).toBe('/play/tok/student');
        expect(JSON.parse(String(post.init?.body))).toEqual({ student_id: 7 });
        expect(post.url).not.toContain('B%C6%A1');
        expect(screen.getByText('Bé: Bơ')).toBeInTheDocument();
        expect(Object.values({ ...window.localStorage }).join('|')).not.toContain('Bơ');
    });

    it('máy chủ không trả lời thì vẫn vào được F3 (không treo phụ huynh)', async () => {
        stubFetch({ '/play/tok/roster': okRoster, '/play/tok/student': () => json({}, 500) });
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();
        await screen.findByTestId('kid-list');

        await user.click(kidButton('Cún'));
        await user.click(screen.getByTestId('kid-next'));

        expect(await screen.findByRole('heading', { name: 'Sẵn sàng chưa, Cún?' })).toBeInTheDocument();
    });

    it('mở link lần sau: bé đã chọn lần trước được chọn sẵn', async () => {
        rememberKid('/play/tok/student', 9);
        stubFetch({ '/play/tok/roster': okRoster });
        render(<GameShell payload={payload()} />);

        await screen.findByTestId('kid-list');
        expect(kidButton('Cún')).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText('Chào Cún! Mimi sẵn sàng rồi!')).toBeInTheDocument();
        expect(screen.getByTestId('kid-next')).toBeEnabled();
    });

    it('bé nhớ trên máy không còn trong lớp thì bỏ qua, không chọn nhầm ai', async () => {
        rememberKid('/play/tok/student', 999);
        stubFetch({ '/play/tok/roster': okRoster });
        render(<GameShell payload={payload()} />);

        await screen.findByTestId('kid-list');
        expect(within(screen.getByTestId('kid-list')).queryAllByRole('button', { pressed: true })).toHaveLength(0);
        expect(screen.getByTestId('kid-next')).toBeDisabled();
    });

    it('F3 có `Đổi tên bé` đưa về F1 (vẫn chọn sẵn bé hiện tại)', async () => {
        stubFetch({ '/play/tok/roster': okRoster, '/play/tok/student': okStudent });
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();
        await screen.findByTestId('kid-list');
        await user.click(kidButton('An'));
        await user.click(screen.getByTestId('kid-next'));
        await screen.findByRole('heading', { name: 'Sẵn sàng chưa, An?' });

        await user.click(screen.getByRole('button', { name: 'Đổi tên bé' }));

        await screen.findByTestId('kid-list');
        expect(kidButton('An')).toHaveAttribute('aria-pressed', 'true');
        await user.click(kidButton('Cún'));
        await user.click(screen.getByTestId('kid-next'));
        expect(await screen.findByRole('heading', { name: 'Sẵn sàng chưa, Cún?' })).toBeInTheDocument();
    });

    it('không tải được danh sách: báo nhẹ, có nút Thử lại; thử lại được thì hiện danh sách', async () => {
        let ok = false;
        stubFetch({ '/play/tok/roster': () => (ok ? json(ROSTER) : json({}, 500)) });
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();

        expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được tên các bé');
        ok = true;
        await user.click(screen.getByRole('button', { name: 'Thử lại' }));

        expect(await screen.findByTestId('kid-list')).toBeInTheDocument();
    });

    it('lớp chưa có bé nào: nói rõ và không cho đi tiếp', async () => {
        stubFetch({ '/play/tok/roster': () => json({ classroomName: 'Lớp Trống', students: [] }) });
        render(<GameShell payload={payload()} />);

        expect(await screen.findByText(/Lớp này chưa có bé nào/)).toBeInTheDocument();
        expect(screen.getByTestId('kid-next')).toBeDisabled();
    });

    it('lần đầu có thông báo quyền riêng tư và phải đồng ý; đồng ý rồi thì lần sau không hỏi lại', async () => {
        window.localStorage.clear();
        stubFetch({ '/play/tok/roster': okRoster });
        const { unmount } = render(<GameShell payload={payload()} />);
        const user = userEvent.setup();

        const dialog = await screen.findByRole('dialog', { name: 'Trước khi bắt đầu' });
        expect(dialog).toHaveTextContent('Không lưu họ tên, ngày sinh, ảnh hay vị trí');
        await user.click(within(dialog).getByRole('button', { name: 'Đồng ý và tiếp tục' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        unmount();

        render(<GameShell payload={payload()} />);
        await screen.findByTestId('kid-list');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('xem thử (không có địa chỉ danh sách) vào thẳng F3, như trước', async () => {
        render(<GameShell payload={payload({ mode: 'preview', rosterEndpoint: null, studentEndpoint: null, attemptEndpoint: null, parent: null })} />);

        expect(await screen.findByRole('button', { name: 'Bắt đầu chơi' })).toBeInTheDocument();
        expect(screen.queryByTestId('kid-list')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Đổi tên bé' })).not.toBeInTheDocument();
    });

    it('chọn bé khác thì lượt chơi dùng khóa MỚI (khóa gắn với một bé)', async () => {
        stubFetch({ '/play/tok/roster': okRoster, '/play/tok/student': okStudent });
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const sync = createAnswerSync({ send, storage: null });
        render(<GameShell payload={payload({ questions: [question(1, 'cat', 'con mèo')] })} sync={sync} />);
        const user = userEvent.setup();

        const keys: string[] = [];
        for (const name of ['An', 'Bơ']) {
            await screen.findByTestId('kid-list');
            await user.click(kidButton(name));
            await user.click(screen.getByTestId('kid-next'));
            const start = await screen.findByRole('button', { name: 'Bắt đầu chơi' });
            await waitFor(() => expect(start).toBeEnabled());
            await user.click(start);
            await user.click(await screen.findByRole('button', { name: /Hình con mèo/ }));
            await user.click(screen.getByRole('button', { name: 'Xong' }));
            await screen.findByRole('heading', { name: 'Hoàn thành!' });
            await waitFor(() => expect(send).toHaveBeenCalled());
            keys.push(String(send.mock.calls[send.mock.calls.length - 1][0]));
            // Về F1 bằng "Chọn bé khác" ở F9 để chơi bé tiếp theo.
            if (name === 'An') {
                results({ ok: true });
                await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));
                await passGate(user);
                await user.click(await screen.findByRole('button', { name: 'Chọn bé khác' }));
            }
        }

        expect(keys[0]).not.toBe(keys[1]);
        expect(send.mock.calls.map((c) => c[1].student_id)).toContain(3);
        expect(send.mock.calls.map((c) => c[1].student_id)).toContain(7);
    });
});

/** fetch giả cho kết quả F9. */
function results(options: { ok?: boolean; pendingTimes?: number; payload?: ParentResults } = {}) {
    let pending = options.pendingTimes ?? 0;
    stubFetch({
        '/play/tok/roster': okRoster,
        '/play/tok/student': okStudent,
        '/play/tok/results/': () => {
            if (pending > 0) {
                pending--;

                return json({ pending: true }, 202);
            }

            return options.ok === false ? json({}, 500) : json(options.payload ?? RESULTS);
        },
    });
}

/** Qua cổng phụ huynh bằng cách đọc phép tính trên màn rồi bấm đúng đáp án. */
async function passGate(user: ReturnType<typeof userEvent.setup>) {
    const question = (await screen.findByTestId('gate-question')).textContent ?? '';
    const [a, b] = question.match(/\d+/g)!.map(Number);
    await user.click(screen.getByRole('button', { name: String(a + b) }));
}

async function finishLesson(user: ReturnType<typeof userEvent.setup>, kid = 'Bơ') {
    await screen.findByTestId('kid-list');
    await user.click(kidButton(kid));
    await user.click(screen.getByTestId('kid-next'));
    const start = await screen.findByRole('button', { name: 'Bắt đầu chơi' });
    await waitFor(() => expect(start).toBeEnabled());
    await user.click(start);
    await user.click(await screen.findByRole('button', { name: /Hình con mèo/ }));
    await user.click(screen.getByRole('button', { name: 'Tiếp' }));
    await user.click(screen.getByRole('button', { name: /Hình con chó/ }));
    await user.click(screen.getByRole('button', { name: 'Xong' }));
    await screen.findByRole('heading', { name: 'Hoàn thành!' });
}

describe('F8: hoàn thành, sticker, thẻ Dành cho bố mẹ', () => {
    const sync = () => createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });

    it('có thẻ sticker mới và thẻ "Dành cho bố mẹ" khi cô cho phụ huynh xem kết quả', async () => {
        results();
        render(<GameShell payload={payload()} sync={sync()} />);
        await finishLesson(userEvent.setup());

        expect(screen.getByTestId('sticker-card')).toHaveTextContent('STICKER MỚI');
        expect(screen.getByTestId('sticker-card')).toHaveTextContent('Chú mèo vàng');
        expect(screen.getByTestId('parent-card')).toHaveTextContent('Dành cho bố mẹ');
        expect(screen.getByRole('button', { name: 'Xem kết quả của con' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Chơi lại' })).toBeInTheDocument();
        expect(screen.getByLabelText('Tổng số sao: 6')).toBeInTheDocument();
    });

    it('cô không bật cho phụ huynh xem: không có thẻ "Dành cho bố mẹ"', async () => {
        results();
        render(<GameShell payload={payload({ parent: { enabled: false, resultsEndpoint: '/play/tok/results/__KEY__' } })} sync={sync()} />);
        await finishLesson(userEvent.setup());

        expect(screen.queryByTestId('parent-card')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Xem kết quả của con' })).not.toBeInTheDocument();
    });

    it('cô tắt "Cho bé chơi lại nhiều lần": không có nút Chơi lại', async () => {
        results();
        render(<GameShell payload={payload({ allowReplay: false })} sync={sync()} />);
        await finishLesson(userEvent.setup());

        expect(screen.queryByRole('button', { name: 'Chơi lại' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Xem kết quả của con' })).toBeInTheDocument();
    });
});

describe('F9: cổng phụ huynh và kết quả', () => {
    async function openGate() {
        results();
        const sync: AnswerSync = createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = userEvent.setup();
        await finishLesson(user);
        await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));

        return user;
    }

    it('chặn bằng một phép cộng, ba đáp án; chưa qua thì không gọi máy chủ lấy kết quả', async () => {
        const user = await openGate();

        expect(await screen.findByText('Bố mẹ trả lời giúp con nhé')).toBeInTheDocument();
        expect(screen.getByText('Chọn đáp án đúng để xem kết quả.')).toBeInTheDocument();
        expect(screen.getByTestId('gate-question')).toHaveTextContent(/^\d+ \+ \d+ = \?$/);
        const group = screen.getByRole('group', { name: 'Các đáp án' });
        expect(within(group).getAllByRole('button')).toHaveLength(3);
        expect(screen.queryByTestId('parent-results')).not.toBeInTheDocument();
        expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.some(([u]) => String(u).startsWith('/play/tok/results/'))).toBe(false);
        expect(user).toBeDefined();
    });

    it('chọn sai: báo "Chưa đúng, bố mẹ thử lại nhé." và đổi phép tính; chọn đúng thì ra kết quả', async () => {
        const user = await openGate();
        await screen.findByTestId('gate-question');

        const [a, b] = (screen.getByTestId('gate-question').textContent ?? '').match(/\d+/g)!.map(Number);
        const wrongButton = within(screen.getByRole('group', { name: 'Các đáp án' }))
            .getAllByRole('button')
            .find((button) => button.textContent !== String(a + b))!;
        await user.click(wrongButton);

        expect(screen.getByRole('alert')).toHaveTextContent('Chưa đúng, bố mẹ thử lại nhé.');
        expect(screen.queryByTestId('parent-results')).not.toBeInTheDocument();

        await passGate(user);
        expect(await screen.findByTestId('parent-results')).toBeInTheDocument();
    });

    it('qua cổng: "2/3 từ đúng · 3:40", từ cần ôn có hình, phiên âm, nghĩa; ghi chú cô cũng xem được', async () => {
        const user = await openGate();
        await passGate(user);

        const score = await screen.findByTestId('result-score');
        expect(score).toHaveTextContent('2/3');
        expect(score).toHaveTextContent('từ đúng · 3:40');
        expect(screen.getByText('Bơ · Con vật quanh em')).toBeInTheDocument();
        const review = screen.getByTestId('review-list');
        expect(within(review).getByText('fish')).toBeInTheDocument();
        expect(within(review).getByText('/fɪʃ/ · con cá')).toBeInTheDocument();
        expect(review.querySelector('img')).toHaveAttribute('src', '/img/fish.webp');
        expect(screen.getByText('Cô giáo cũng xem được kết quả này. Hệ thống chỉ lưu tên gọi của con.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Chọn bé khác' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Chơi lại' })).toBeInTheDocument();
    });

    it('khóa lượt chơi nằm ở địa chỉ lấy kết quả; địa chỉ không có tên bé', async () => {
        const user = await openGate();
        await passGate(user);
        await screen.findByTestId('result-score');

        const urls = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.map(([u]) => String(u)).filter((u) => u.startsWith('/play/tok/results/'));
        expect(urls.length).toBeGreaterThan(0);
        expect(urls[0]).toMatch(/^\/play\/tok\/results\/[A-Za-z0-9_-]{16,64}$/);
        expect(urls[0]).not.toContain('B');
    });

    it('máy bé còn đang gửi (202): báo "đang lưu" rồi hiện kết quả khi có', async () => {
        results({ pendingTimes: 1 });
        const sync = createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = userEvent.setup();
        await finishLesson(user);
        await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));
        await passGate(user);

        expect(await screen.findByText(/đang được lưu/)).toBeInTheDocument();
        expect(await screen.findByTestId('result-score', undefined, { timeout: 4000 })).toHaveTextContent('2/3');
    });

    it('đúng hết thì không có từ cần ôn và khen nhẹ', async () => {
        results({ payload: { score: 3, total: 3, durationSec: 60, review: [] } });
        const sync = createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = userEvent.setup();
        await finishLesson(user);
        await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));
        await passGate(user);

        expect(await screen.findByTestId('review-none')).toHaveTextContent('giỏi quá');
    });

    it('bài chỉ học bằng thẻ từ (0 câu chấm): nói rõ chưa có điểm', async () => {
        results({ payload: { score: 0, total: 0, durationSec: 30, review: [] } });
        const sync = createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = userEvent.setup();
        await finishLesson(user);
        await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));
        await passGate(user);

        expect(await screen.findByTestId('result-ungraded')).toBeInTheDocument();
        expect(screen.queryByTestId('result-score')).not.toBeInTheDocument();
    });

    it('lấy kết quả lỗi: báo nhẹ và có nút Thử lại', async () => {
        results({ ok: false });
        vi.useFakeTimers({ shouldAdvanceTime: true });
        try {
            const sync = createAnswerSync({ send: vi.fn().mockResolvedValue('ok'), storage: null });
            render(<GameShell payload={payload()} sync={sync} />);
            const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
            await finishLesson(user);
            await user.click(screen.getByRole('button', { name: 'Xem kết quả của con' }));
            await passGate(user);
            await vi.advanceTimersByTimeAsync(60_000);

            expect(await screen.findByRole('alert')).toHaveTextContent('Chưa lấy được kết quả');
            expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    });

    it('Chơi lại ở F9 về F3; Chọn bé khác về F1 chưa chọn ai', async () => {
        const user = await openGate();
        await passGate(user);
        await user.click(await screen.findByRole('button', { name: 'Chọn bé khác' }));

        await screen.findByTestId('kid-list');
        expect(within(screen.getByTestId('kid-list')).queryAllByRole('button', { pressed: true })).toHaveLength(0);
    });
});
