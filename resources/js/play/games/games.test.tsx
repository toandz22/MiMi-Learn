import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GameShell } from '../components/game-shell';
import { type AnswerSync, type AttemptBody, createAnswerSync, type SendOutcome } from '../lib/answer-sync';
import { sha256Hex } from '../lib/sha256';
import { type PlayPayload, type PlayQuestion } from '../types';

// P1.09: năm trò chơi chạy trong khung thật (GameShell), kiểm luật từng trò: đúng/sai/gợi ý/sao/kết quả gửi đi.

const WORDS = [
    { id: 1, headword: 'cat', meaning: 'con mèo' },
    { id: 2, headword: 'dog', meaning: 'con chó' },
    { id: 3, headword: 'fish', meaning: 'con cá' },
];
const word = (id: number) => WORDS.find((w) => w.id === id)!;
const saltOf = (id: string) => `salt-${id}`.padEnd(16, '0');

const base = (game: string, wordId: number): PlayQuestion => ({
    id: `${game}:${wordId}`,
    game,
    wordId,
    headword: word(wordId).headword,
    ipa: '/x/',
    meaningVi: word(wordId).meaning,
    options: [],
    salt: saltOf(`${game}:${wordId}`),
    proof: sha256Hex(`${saltOf(`${game}:${wordId}`)}:${wordId}`),
});

const n1 = (wordId: number): PlayQuestion => ({
    ...base('N1', wordId),
    options: WORDS.map((w) => ({ id: w.id, imageUrl: null, label: w.meaning })),
});
const l1 = (wordId: number): PlayQuestion => ({
    ...base('L1', wordId),
    options: WORDS.map((w) => ({ id: w.id, imageUrl: null, label: w.meaning })),
});
const n2 = (wordId: number): PlayQuestion => ({ ...base('N2', wordId), imageUrl: null });
/** `shownId` = từ hiện cạnh hình; bằng `wordId` thì khớp. */
const m6 = (wordId: number, shownId: number): PlayQuestion => {
    const q = base('M6', wordId);

    return { ...q, imageUrl: null, shownWord: word(shownId).headword, proof: sha256Hex(`${q.salt}:${shownId === wordId ? 1 : 0}`) };
};
/** Vòng ghép cặp; hình xáo ngược thứ tự từ. */
const m1 = (wordIds: number[]): PlayQuestion => {
    const q = base('M1', wordIds[0]);

    return {
        ...q,
        options: [...wordIds].reverse().map((id) => ({ id, imageUrl: null, label: word(id).meaning })),
        pairs: wordIds.map((id) => ({
            wordId: id,
            headword: word(id).headword,
            ipa: '/x/',
            meaningVi: word(id).meaning,
            proof: sha256Hex(`${q.salt}:${id}:${id}`),
        })),
    };
};

const payload = (questions: PlayQuestion[]): PlayPayload => ({
    mode: 'play',
    title: 'Con vật quanh em',
    wordCount: 3,
    estimatedMinutes: 2,
    questions,
    assets: { images: [] },
    voice: { accent: 'en-GB', gender: 'female', rate: 'slow' },
    student: { id: 7, name: 'Bin' },
    attemptEndpoint: '/play/tok/attempts/__KEY__',
    allowReplay: true,
    supportedGames: ['N1', 'N2', 'M1', 'M6', 'L1'],
});

type Send = ReturnType<typeof vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>>;

function setup(questions: PlayQuestion[]) {
    const send: Send = vi.fn<(e: string, b: AttemptBody) => Promise<SendOutcome>>().mockResolvedValue('ok');
    const sync: AnswerSync = createAnswerSync({ send, storage: null });
    render(<GameShell payload={payload(questions)} sync={sync} />);

    return { send, lastBody: () => send.mock.calls[send.mock.calls.length - 1][1] };
}

async function start() {
    const user = userEvent.setup();
    const button = await screen.findByRole('button', { name: 'Bắt đầu chơi' });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    // Mỗi trò là một chunk nạp lười: chờ hết "Đang tải…" của Suspense rồi mới thao tác.
    await waitFor(() => expect(screen.queryByText('Đang tải hình…')).not.toBeInTheDocument());

    return user;
}

const stars = () => screen.getByTestId('star-count');

beforeEach(() => {
    window.localStorage.clear();
});

describe('L1 Trắc nghiệm chữ', () => {
    const option = (meaning: string) => screen.getByRole('button', { name: new RegExp(`Nghĩa ${meaning}`) });

    it('hiện từ tiếng Anh và đáp án CHỮ; đúng ngay được 3 sao; sai rồi đúng được 2 sao; kết quả gửi đúng', async () => {
        const { lastBody } = setup([l1(1), l1(2)]);
        const user = await start();

        expect(await screen.findByTestId('l1-word')).toHaveTextContent('cat');
        expect(within(option('con chó')).getByText('con chó')).toBeInTheDocument(); // chữ, không phải hình
        await user.click(option('con mèo'));
        expect(stars()).toHaveTextContent('3');
        expect(screen.getByText('cat nghĩa là con mèo! Giỏi quá!')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));

        await user.click(option('con cá'));
        expect(option('con cá')).toHaveAttribute('data-state', 'wrong');
        expect(screen.getByText('Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!')).toBeInTheDocument();
        await user.click(option('con chó'));
        expect(stars()).toHaveTextContent('5');
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        await waitFor(() => expect(lastBody().finished).toBe(true));
        expect(lastBody().answers).toEqual([
            { game: 'L1', word_id: 1, choices: [1] },
            { game: 'L1', word_id: 2, choices: [3, 2] },
        ]);
    });

    it('sai từ 2 lần: đáp án đúng nhấp nháy và Mimi gợi ý', async () => {
        setup([l1(1)]);
        const user = await start();

        await user.click(option('con chó'));
        await user.click(option('con cá'));

        expect(screen.getByText('Mimi gợi ý nè, đáp án đang nhấp nháy!')).toBeInTheDocument();
        expect(option('con mèo').className).toContain('animate-mimi-hintp');
    });
});

describe('M6 Đúng hay sai', () => {
    const yes = () => screen.getByRole('button', { name: /Đúng/ });
    const no = () => screen.getByRole('button', { name: /^Sai/ });

    it('cặp khớp, chọn Đúng ngay: thẻ xanh ngọc, 3 sao, Mimi nói nghĩa', async () => {
        const { lastBody } = setup([m6(1, 1)]);
        const user = await start();

        expect(await screen.findByTestId('m6-word')).toHaveTextContent('cat');
        await user.click(yes());

        expect(screen.getByTestId('m6-card')).toHaveAttribute('data-state', 'correct');
        expect(screen.getByText('Đúng rồi! cat nghĩa là con mèo!')).toBeInTheDocument();
        expect(stars()).toHaveTextContent('3');
        await user.click(screen.getByRole('button', { name: 'Xong' }));
        await waitFor(() => expect(lastBody().answers).toEqual([{ game: 'M6', word_id: 1, choices: [1] }]));
    });

    it('cặp KHÔNG khớp, chọn Sai: Mimi giải thích "Đây là con chó (dog), không phải fish!"', async () => {
        setup([m6(2, 3)]);
        const user = await start();

        expect(screen.getByTestId('m6-word')).toHaveTextContent('fish');
        await user.click(no());

        expect(screen.getByText('Đúng rồi! Đây là con chó (dog), không phải fish!')).toBeInTheDocument();
        expect(stars()).toHaveTextContent('3');
    });

    it('sai lần 1 được thử lại: "Chưa đúng…", đúng ở lần 2 được 2 sao', async () => {
        const { lastBody } = setup([m6(1, 1)]);
        const user = await start();

        await user.click(no());
        expect(screen.getByText('Chưa đúng. Bé thử lại một lần nữa nhé!')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Xong' })).not.toBeInTheDocument(); // chưa xong câu
        await user.click(yes());
        expect(stars()).toHaveTextContent('2');
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        await waitFor(() => expect(lastBody().answers).toEqual([{ game: 'M6', word_id: 1, choices: [0, 1] }]));
    });

    it('sai lần 2: HIỆN đáp án kèm giải thích, được 1 sao, câu xong', async () => {
        const { lastBody } = setup([m6(2, 3)]);
        const user = await start();

        await user.click(yes()); // không khớp nên Đúng là sai
        await user.click(yes());

        expect(screen.getByText('Đáp án là Sai. Đây là con chó (dog), không phải fish!')).toBeInTheDocument();
        expect(no()).toHaveAttribute('data-state', 'correct'); // đáp án hiện ra
        expect(stars()).toHaveTextContent('1');
        await user.click(screen.getByRole('button', { name: 'Xong' }));
        await waitFor(() => expect(lastBody().answers).toEqual([{ game: 'M6', word_id: 2, choices: [1, 1] }]));
    });
});

describe('M1 Ghép cặp từ và hình', () => {
    const wordBtn = (id: number) => screen.getByTestId(`m1-word-${id}`);
    const imageBtn = (id: number) => screen.getByTestId(`m1-image-${id}`);

    it('chạm từ trước rồi chạm hình; chạm hình khi chưa chọn từ thì Mimi nhắc, không làm gì', async () => {
        setup([m1([1, 2, 3])]);
        const user = await start();

        await user.click(await screen.findByTestId('m1-image-1'));
        expect(screen.getByText('Chạm vào một từ trước nhé!')).toBeInTheDocument();
        expect(imageBtn(1)).toHaveAttribute('data-state', 'default');
        expect(stars()).toHaveTextContent('0');

        await user.click(wordBtn(1));
        expect(wordBtn(1)).toHaveAttribute('data-state', 'selected');
        await user.click(imageBtn(1));
        expect(wordBtn(1)).toHaveAttribute('data-state', 'correct');
        expect(imageBtn(1)).toHaveAttribute('data-state', 'correct');
        expect(wordBtn(1)).toBeDisabled(); // cặp đã khóa
    });

    it('sai: hình đỏ rung rồi thử lại được; sai ≥ 2 lần thì hình đúng nhấp nháy', async () => {
        setup([m1([1, 2, 3])]);
        const user = await start();

        await user.click(wordBtn(1));
        await user.click(imageBtn(2));
        expect(imageBtn(2)).toHaveAttribute('data-state', 'wrong');
        expect(screen.getByText('Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!')).toBeInTheDocument();
        await user.click(imageBtn(3));

        expect(screen.getByText('Mimi gợi ý: hình đang nhấp nháy là của từ bé chọn đó!')).toBeInTheDocument();
        expect(imageBtn(1).className).toContain('animate-mimi-hintp');
    });

    it('xong cả vòng: sao 3 cho cặp đúng ngay, 2 cho cặp sai trước; Xong → kết quả từng từ một dòng', async () => {
        const { lastBody } = setup([m1([1, 2, 3])]);
        const user = await start();

        await user.click(wordBtn(1));
        await user.click(imageBtn(1)); // đúng ngay: 3
        await user.click(wordBtn(2));
        await user.click(imageBtn(3)); // sai
        await user.click(imageBtn(2)); // đúng sau khi sai: 2
        expect(screen.queryByRole('button', { name: 'Xong' })).not.toBeInTheDocument(); // còn cặp chưa nối
        await user.click(wordBtn(3));
        await user.click(imageBtn(3)); // đúng ngay: 3

        expect(stars()).toHaveTextContent('8');
        expect(screen.getByText('Bé nối đúng hết rồi! Giỏi quá!')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        await waitFor(() => expect(lastBody().finished).toBe(true));
        expect(lastBody().answers).toEqual([
            { game: 'M1', word_id: 1, choices: [1] },
            { game: 'M1', word_id: 2, choices: [3, 2] },
            { game: 'M1', word_id: 3, choices: [3] },
        ]);
    });

    it('đổi ý giữa chừng: chạm từ khác thì đổi từ đang chọn; hình chạm tính cho từ đang chọn', async () => {
        const { lastBody } = setup([m1([1, 2])]);
        const user = await start();

        await user.click(wordBtn(1));
        await user.click(wordBtn(2));
        expect(wordBtn(1)).toHaveAttribute('data-state', 'default');
        expect(wordBtn(2)).toHaveAttribute('data-state', 'selected');
        await user.click(imageBtn(2));
        await user.click(wordBtn(1));
        await user.click(imageBtn(1));
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        await waitFor(() =>
            expect(lastBody().answers).toEqual([
                { game: 'M1', word_id: 1, choices: [1] },
                { game: 'M1', word_id: 2, choices: [2] },
            ]),
        );
    });
});

describe('N2 Thẻ học từ', () => {
    const card = () => screen.getByTestId('n2-card');

    it('chạm thẻ lật ra từ + nghĩa, đọc từ, +1 sao (không chấm); lật lại không cộng thêm', async () => {
        setup([n2(1), n2(2)]);
        const user = await start();

        expect(await screen.findByTestId('n2-card')).toHaveAttribute('data-flipped', 'false');
        await user.click(card());
        expect(card()).toHaveAttribute('data-flipped', 'true');
        expect(screen.getByText('Nói theo Mimi nào: cat!')).toBeInTheDocument();
        expect(stars()).toHaveTextContent('1');

        await user.click(card()); // lật lại
        await user.click(card());
        expect(stars()).toHaveTextContent('1');
        expect(screen.queryByRole('button', { name: 'Tiếp' })).not.toBeInTheDocument(); // N2 tự có nút Thẻ tiếp
    });

    it('Thẻ tiếp mờ khi chưa lật; bấm sớm thì Mimi nhắc lật trước và KHÔNG sang thẻ', async () => {
        setup([n2(1), n2(2)]);
        const user = await start();

        const next = screen.getByRole('button', { name: 'Thẻ tiếp' });
        expect(next).toHaveAttribute('aria-disabled', 'true');
        await user.click(next);

        expect(screen.getByText('Lật thẻ trước nhé!')).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Tiến độ bài học' })).toHaveAttribute('aria-valuenow', '0');
        expect(screen.getByTestId('n2-word')).toHaveTextContent('cat'); // vẫn thẻ đầu
    });

    it('lật hết các thẻ: thẻ cuối nút là Xong; kết quả gửi đủ nhưng không có cờ đúng/sai', async () => {
        const { lastBody } = setup([n2(1), n2(2)]);
        const user = await start();

        await user.click(card());
        await user.click(screen.getByRole('button', { name: 'Thẻ tiếp' }));
        expect(await screen.findByTestId('n2-word')).toHaveTextContent('dog');
        await user.click(card());
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        expect(await screen.findByRole('heading', { name: 'Hoàn thành!' })).toBeInTheDocument();
        expect(screen.getByLabelText('Tổng số sao: 2')).toBeInTheDocument();
        await waitFor(() => expect(lastBody().finished).toBe(true));
        expect(lastBody().answers).toEqual([
            { game: 'N2', word_id: 1, choices: [1] },
            { game: 'N2', word_id: 2, choices: [2] },
        ]);
    });
});

describe('Chuỗi nhiều trò trong một bài', () => {
    it('chạy lần lượt các trò, mỗi trò nạp riêng, kết quả gửi chung một lượt', async () => {
        const { lastBody } = setup([n2(1), n1(1), m6(1, 1)]);
        const user = await start();

        await user.click(screen.getByTestId('n2-card'));
        await user.click(screen.getByRole('button', { name: 'Thẻ tiếp' }));
        await user.click(await screen.findByRole('button', { name: /Hình con mèo/ }));
        await user.click(screen.getByRole('button', { name: 'Tiếp' }));
        await user.click(await screen.findByRole('button', { name: /Đúng/ }));
        await user.click(screen.getByRole('button', { name: 'Xong' }));

        expect(await screen.findByRole('heading', { name: 'Hoàn thành!' })).toBeInTheDocument();
        await waitFor(() => expect(lastBody().finished).toBe(true));
        expect(lastBody().answers.map((a) => a.game)).toEqual(['N2', 'N1', 'M6']);
    });
});
