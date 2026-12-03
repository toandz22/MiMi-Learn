import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type AnswerSync, type AttemptBody, createAnswerSync, type SendOutcome } from '../lib/answer-sync';
import { sha256Hex } from '../lib/sha256';
import { type PlayPayload, type PlayQuestion } from '../types';
import { GameShell } from './game-shell';

const WORDS = [
    { id: 1, headword: 'cat', meaning: 'con mèo' },
    { id: 2, headword: 'dog', meaning: 'con chó' },
    { id: 3, headword: 'fish', meaning: 'con cá' },
];

function makeQuestion(wordId: number): PlayQuestion {
    const word = WORDS.find((w) => w.id === wordId)!;
    const salt = `salt000000000${wordId}`;

    return {
        id: `N1:${wordId}`,
        game: 'N1',
        wordId,
        headword: word.headword,
        ipa: '/x/',
        meaningVi: word.meaning,
        options: WORDS.map((w) => ({ id: w.id, imageUrl: null, label: w.meaning })),
        salt,
        proof: sha256Hex(`${salt}:${wordId}`),
    };
}

const payload = (overrides: Partial<PlayPayload> = {}): PlayPayload => ({
    mode: 'play',
    title: 'Con vật quanh em',
    wordCount: 3,
    estimatedMinutes: 2,
    questions: WORDS.map((w) => makeQuestion(w.id)),
    assets: { images: [] },
    voice: { accent: 'en-GB', gender: 'female', rate: 'slow' },
    student: { id: 7, name: 'Bin' },
    attemptEndpoint: '/play/tok/attempts/__KEY__',
    allowReplay: true,
    supportedGames: ['N1'],
    ...overrides,
});

const optionButton = (meaning: string) => screen.getByRole('button', { name: new RegExp(`Hình ${meaning}`) });

async function startGame() {
    const user = userEvent.setup();
    const start = await screen.findByRole('button', { name: 'Bắt đầu chơi' });
    await waitFor(() => expect(start).toBeEnabled());
    await user.click(start);

    return user;
}

beforeEach(() => {
    window.localStorage.clear();
});
afterEach(() => {
    vi.restoreAllMocks();
});

describe('GameShell: F3 → F4 → F8', () => {
    it('F3 chào đúng tên bé, nêu số từ, và có nhắc bật tiếng', async () => {
        render(<GameShell payload={payload()} />);

        expect(await screen.findByRole('heading', { name: 'Sẵn sàng chưa, Bin?' })).toBeInTheDocument();
        expect(screen.getByText('3 từ mới · khoảng 2 phút')).toBeInTheDocument();
        expect(screen.getByText(/Bố mẹ bật tiếng giúp con/)).toBeInTheDocument();
        expect(screen.getByText('Bé: Bin')).toBeInTheDocument();
    });

    it('chơi trọn bài: sai thì đỏ và mất sao, đúng thì có nút Tiếp, xong thì ra màn Hoàn thành và gửi kết quả', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const sync = createAnswerSync({ send, storage: null });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = await startGame();

        // Câu 1 (cat): chạm đúng ngay → 3 sao, hiện nút Tiếp, thanh tiến độ 1/3
        expect(await screen.findByTestId('n1-word')).toHaveTextContent('cat');
        await user.click(optionButton('con mèo'));
        expect(screen.getByTestId('star-count')).toHaveTextContent('3');
        expect(screen.getByRole('progressbar', { name: 'Tiến độ bài học' })).toHaveAttribute('aria-valuenow', '1');
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));

        // Câu 2 (dog): sai một lần rồi đúng → +2 sao; ô sai báo "Sai" bằng chữ, không chỉ bằng màu
        expect(await screen.findByTestId('n1-word')).toHaveTextContent('dog');
        await user.click(optionButton('con cá'));
        expect(optionButton('con cá')).toHaveAttribute('data-state', 'wrong');
        expect(screen.getByText('Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Tiếp' })).not.toBeInTheDocument(); // chưa đúng thì chưa sang câu
        await user.click(optionButton('con chó'));
        expect(screen.getByTestId('star-count')).toHaveTextContent('5');
        expect(screen.getByText('dog nghĩa là con chó! Giỏi quá!')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));

        // Câu 3 (fish, cuối): đúng ngay → nút "Xong"
        await user.click(optionButton('con cá'));
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        // F8
        expect(await screen.findByRole('heading', { name: 'Hoàn thành!' })).toBeInTheDocument();
        expect(screen.getByText('Con đã học 3 từ mới')).toBeInTheDocument();
        expect(screen.getByLabelText('Tổng số sao: 8')).toBeInTheDocument();

        // Kết quả gửi về máy chủ: mã từ và các ô đã chạm theo thứ tự, KHÔNG có cờ đúng/sai (máy chủ tự chấm)
        await waitFor(() => expect(send).toHaveBeenCalled());
        const [endpoint, body] = send.mock.calls[send.mock.calls.length - 1];
        expect(endpoint).toMatch(/^\/play\/tok\/attempts\/[A-Za-z0-9_-]{16,64}$/);
        expect(body).toMatchObject({ student_id: 7, finished: true });
        expect(body.answers).toEqual([
            { game: 'N1', word_id: 1, choices: [1] },
            { game: 'N1', word_id: 2, choices: [3, 2] },
            { game: 'N1', word_id: 3, choices: [3] },
        ]);
        expect(JSON.stringify(body)).not.toMatch(/correct/i);
    });

    it('Chơi lại quay về F3 và dùng khóa lượt chơi MỚI', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const sync = createAnswerSync({ send, storage: null });
        render(<GameShell payload={payload({ questions: [makeQuestion(1), makeQuestion(2)].slice(0, 2) })} sync={sync} />);

        let user = await startGame();
        await user.click(optionButton('con mèo'));
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));
        await user.click(optionButton('con chó'));
        await user.click(screen.getByRole('button', { name: 'Xong' }));
        await user.click(await screen.findByRole('button', { name: 'Chơi lại' }));

        user = await startGame();
        await user.click(optionButton('con mèo'));
        await waitFor(() => expect(send.mock.calls.length).toBeGreaterThanOrEqual(3));

        const keys = new Set(send.mock.calls.map(([endpoint]) => endpoint));
        expect(keys.size).toBe(2);
    });

    it('mất mạng giữa chừng: báo nhẹ, bé vẫn chơi tiếp, có mạng lại thì thông báo biến mất và kết quả được gửi', async () => {
        let online = false;
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>(async () => (online ? 'ok' : 'retry'));
        const sync = createAnswerSync({ send, storage: null, backoffMs: [40] });
        render(<GameShell payload={payload()} sync={sync} />);
        const user = await startGame();

        await user.click(optionButton('con mèo'));
        expect(await screen.findByText(/Mạng đang chập chờn/)).toBeInTheDocument();

        // Vẫn chơi tiếp được khi mất mạng
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));
        await user.click(optionButton('con chó'));
        expect(screen.getByRole('button', { name: 'Tiếp' })).toBeInTheDocument();

        online = true;
        await waitFor(() => expect(screen.queryByText(/Mạng đang chập chờn/)).not.toBeInTheDocument(), { timeout: 2000 });
        expect(send.mock.calls[send.mock.calls.length - 1][1].answers).toHaveLength(2); // gửi bù đủ cả hai câu
    });

    it('chế độ xem thử (D7): chơi được nhưng KHÔNG ghi attempt', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        const sync: AnswerSync = createAnswerSync({ send, storage: null });
        render(<GameShell payload={payload({ mode: 'preview', student: null, attemptEndpoint: null })} sync={sync} />);

        expect(await screen.findByText('Đang xem thử: kết quả không được lưu.')).toBeInTheDocument();
        const user = await startGame();
        await user.click(optionButton('con mèo'));
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));

        expect(send).not.toHaveBeenCalled();
    });

    it('chưa chọn bé (student = null) thì cũng không ghi attempt', async () => {
        const send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
        render(<GameShell payload={payload({ student: null })} sync={createAnswerSync({ send, storage: null })} />);

        const user = await startGame();
        await user.click(optionButton('con mèo'));

        expect(send).not.toHaveBeenCalled();
    });

    it('sai từ 2 lần: ô đúng nhấp nháy và Mimi gợi ý', async () => {
        render(<GameShell payload={payload()} />);
        const user = await startGame();

        await user.click(optionButton('con chó'));
        await user.click(optionButton('con cá'));

        expect(screen.getByText('Mimi gợi ý nè, hình đang nhấp nháy!')).toBeInTheDocument();
        expect(optionButton('con mèo').className).toContain('animate-mimi-hintp');
    });

    it('công tắc Hiệu ứng tắt animation toàn trang và được nhớ trong máy', async () => {
        render(<GameShell payload={payload()} />);
        const user = userEvent.setup();

        await user.click(await screen.findByRole('button', { name: 'Hiệu ứng: đang bật' }));

        expect(document.documentElement.dataset.fx).toBe('off');
        expect(JSON.parse(window.localStorage.getItem('mimi.play.settings')!)).toMatchObject({ fx: false });
        expect(screen.getByRole('button', { name: 'Hiệu ứng: đang tắt' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('cô tắt âm thanh của bài (D6) thì màn chơi bắt đầu ở chế độ tắt tiếng, bé vẫn bật lại được', async () => {
        render(<GameShell payload={payload({ mode: 'preview', settings: { sound: false } })} />);
        const user = userEvent.setup();

        const toggle = await screen.findByRole('button', { name: /Âm thanh/ });
        expect(toggle).toHaveAttribute('aria-pressed', 'false');
        await user.click(toggle);
        expect(screen.getByRole('button', { name: /Âm thanh/ })).toHaveAttribute('aria-pressed', 'true');
    });

    it('Mimi ngủ sau 9 giây không chạm và tỉnh khi chạm', async () => {
        vi.useFakeTimers();
        try {
            render(<GameShell payload={payload()} />);

            act(() => void vi.advanceTimersByTime(9100));
            expect(screen.getByText('Zzz… Mimi buồn ngủ. Chạm Mimi nhé!')).toBeInTheDocument();

            fireEvent.pointerDown(window);
            expect(screen.queryByText('Zzz… Mimi buồn ngủ. Chạm Mimi nhé!')).not.toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    });

    it('bài không có câu nào chơi được: báo rõ và không cho bắt đầu', async () => {
        render(<GameShell payload={payload({ questions: [], wordCount: 0 })} />);

        expect(await screen.findByRole('alert')).toHaveTextContent('chưa có trò nào chơi được');
        expect(screen.getByRole('button', { name: 'Bắt đầu chơi' })).toBeDisabled();
    });

    it('hình hỏng không treo ô: hiện chữ nghĩa thay thế và vẫn chạm được', async () => {
        const broken = payload({
            questions: [{ ...makeQuestion(1), options: WORDS.map((w) => ({ id: w.id, imageUrl: `/hong/${w.id}.webp`, label: w.meaning })) }],
        });
        render(<GameShell payload={broken} />);
        const user = await startGame();

        for (const img of document.querySelectorAll('img')) fireEvent.error(img);
        await user.click(optionButton('con mèo'));

        expect(screen.getByRole('button', { name: 'Xong' })).toBeInTheDocument();
    });
});
