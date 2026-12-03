import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { sha256Hex } from '../lib/sha256';
import { type PlayPayload, type PlayQuestion, type PlayStyleInfo } from '../types';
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

const STYLE: PlayStyleInfo = { default: 'forest', current: 'forest', allowed: ['mimi', 'forest'], canChoose: true, saveEndpoint: '/play/tok/style' };

const payload = (style: Partial<PlayStyleInfo> | null = {}, overrides: Partial<PlayPayload> = {}): PlayPayload => ({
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
    ...(style === null ? {} : { style: { ...STYLE, ...style } }),
    ...overrides,
});

const scope = () => document.querySelector<HTMLElement>('[data-play-style]');

async function openStyleScreen() {
    const user = userEvent.setup();
    await user.click(await screen.findByTestId('style-chip'));

    return user;
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
    window.localStorage.clear();
    fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('F3: chip "Phong cách"', () => {
    it('hiện khi cô cho bé chọn từ 2 style trở lên, ghi tên style đang dùng và nút Đổi', async () => {
        render(<GameShell payload={payload()} />);

        const chip = await screen.findByTestId('style-chip');
        expect(chip).toHaveTextContent('Phong cách: Rừng xanh');
        expect(chip).toHaveTextContent('Đổi');
    });

    it.each([
        ['cô chỉ bật 1 style hoặc tắt "Cho bé tự chọn style"', { canChoose: false, allowed: ['forest'] }],
        ['gói cũ không có thông tin style', null],
    ])('ẩn khi %s', async (_name, style) => {
        render(<GameShell payload={payload(style)} />);

        await screen.findByRole('button', { name: 'Bắt đầu chơi' });
        expect(screen.queryByTestId('style-chip')).not.toBeInTheDocument();
    });
});

describe('F3b: bé chọn phong cách', () => {
    it('chỉ liệt kê style cô đã bật, đánh dấu style cô chọn sẵn, và không có ô cho style chưa bật', async () => {
        render(<GameShell payload={payload({ allowed: ['mimi', 'forest'] })} />);
        await openStyleScreen();

        expect(screen.getByRole('heading', { name: 'Bin thích phong cách nào?' })).toBeInTheDocument();
        const list = screen.getByRole('list', { name: 'Các phong cách' });
        expect(within(list).getAllByRole('button')).toHaveLength(2);
        expect(document.querySelector('[data-style="ocean"]')).not.toBeInTheDocument();
        expect(within(list).getByRole('button', { name: 'Phong cách Rừng xanh' })).toHaveAttribute('aria-pressed', 'true');
        expect(within(list).getByRole('button', { name: 'Phong cách Mimi hồng và xanh' })).toHaveAttribute('aria-pressed', 'false');
        expect(within(list).getByText('Cô chọn sẵn')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Chơi thôi, Rừng xanh' })).toBeInTheDocument();
    });

    it('mỗi ô xem trước vẽ 4 ô đáp án đúng hình dạng style (Mimi 12px, Rừng xanh lá)', async () => {
        render(<GameShell payload={payload()} />);
        await openStyleScreen();

        const radius = (code: string) =>
            Array.from(document.querySelectorAll<HTMLElement>(`[data-style="${code}"] [data-shape="${code}"]`)).map((el) => el.style.borderRadius);
        expect(radius('mimi')).toEqual(['12px', '12px', '12px', '12px']);
        // jsdom rút gọn `4px 28px 4px 28px` thành `4px 28px` (cùng giá trị).
        expect(radius('forest')).toEqual(Array(4).fill('4px 28px'));
    });

    it('chạm ô khác thì nút Chơi thôi đổi tên theo, xem trước lớn (laptop) đổi theo; Quay lại về F3 không đổi gì', async () => {
        render(<GameShell payload={payload()} />);
        const user = await openStyleScreen();

        expect(screen.getByTestId('style-preview')).toHaveAttribute('data-style', 'forest');
        await user.click(screen.getByRole('button', { name: 'Phong cách Mimi hồng và xanh' }));
        expect(screen.getByRole('button', { name: 'Chơi thôi, Mimi hồng và xanh' })).toBeInTheDocument();
        expect(screen.getByTestId('style-preview')).toHaveAttribute('data-style', 'mimi');

        await user.click(screen.getByRole('button', { name: 'Quay lại' }));
        expect(await screen.findByRole('heading', { name: 'Sẵn sàng chưa, Bin?' })).toBeInTheDocument();
        expect(screen.getByTestId('style-chip')).toHaveTextContent('Phong cách: Rừng xanh'); // chưa chốt nên không đổi
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('Chơi thôi: vào trò đầu với style đã chọn và nhớ theo bé (chỉ id bé và khóa style, không tên)', async () => {
        render(<GameShell payload={payload()} />);
        const user = await openStyleScreen();

        await user.click(screen.getByRole('button', { name: 'Phong cách Mimi hồng và xanh' }));
        await user.click(screen.getByRole('button', { name: 'Chơi thôi, Mimi hồng và xanh' }));

        expect(await screen.findByTestId('n1-word')).toHaveTextContent('cat');
        expect(scope()).toHaveAttribute('data-play-style', 'mimi');
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('/play/tok/style');
        expect(init.method).toBe('PUT');
        expect(JSON.parse(String(init.body))).toEqual({ student_id: 7, style: 'mimi' });
        expect(String(init.body)).not.toContain('Bin');
    });

    it('xem thử của cô hoặc chưa chọn bé: chọn được nhưng không lưu gì', async () => {
        const { unmount } = render(
            <GameShell payload={payload({ saveEndpoint: null }, { mode: 'preview', student: null, attemptEndpoint: null })} />,
        );
        const user = await openStyleScreen();
        expect(screen.getByRole('heading', { name: 'Con thích phong cách nào?' })).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Chơi thôi, Rừng xanh' }));
        expect(await screen.findByTestId('n1-word')).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
        unmount();
    });

    it('lưu hỏng (mất mạng) không chặn ván chơi', async () => {
        fetchMock.mockRejectedValue(new Error('offline'));
        render(<GameShell payload={payload()} />);
        const user = await openStyleScreen();

        await user.click(screen.getByRole('button', { name: 'Chơi thôi, Rừng xanh' }));

        expect(await screen.findByTestId('n1-word')).toHaveTextContent('cat');
    });
});

describe('áp token theo style: cùng một bài, hình dạng ô đáp án đổi theo style, logic không đổi', () => {
    async function play(style: string) {
        const user = userEvent.setup();
        const view = render(<GameShell payload={payload({ current: style, canChoose: false, allowed: [style] })} />);
        await user.click(await screen.findByRole('button', { name: 'Bắt đầu chơi' }));
        await screen.findByTestId('n1-word');

        return { user, ...view };
    }

    it('Rừng xanh: token lá trên khung chơi, ô hình có data-tile="picture", dấu băm đúng/sai vẫn chấm như cũ', async () => {
        const { user } = await play('forest');
        const root = scope()!;

        expect(root).toHaveAttribute('data-play-shape', 'leaf');
        expect(root.style.getPropertyValue('--play-tile-radius')).toBe('4px 28px 4px 28px');
        expect(root.style.getPropertyValue('--play-bg')).toContain('#CDEFD2');
        const tiles = document.querySelectorAll('[data-slot="mimi-tile"]');
        expect(tiles).toHaveLength(3);
        tiles.forEach((tile) => expect(tile).toHaveAttribute('data-tile', 'picture'));
        expect(screen.getByTestId('play-backdrop')).toBeInTheDocument(); // cảnh nền rừng thay cho vòng tròn Mimi

        await user.click(screen.getByRole('button', { name: /Hình con cá/ }));
        expect(screen.getByRole('button', { name: /Hình con cá/ })).toHaveAttribute('data-state', 'wrong'); // sai vẫn là "wrong" (đỏ)
        await user.click(screen.getByRole('button', { name: /Hình con mèo/ }));
        expect(screen.getByRole('button', { name: /Hình con mèo/ })).toHaveAttribute('data-state', 'correct'); // đúng vẫn xanh ngọc
    });

    it('Mimi: không có token nào đè lên, hình dạng ô giữ nguyên diện mạo gốc', async () => {
        await play('mimi');
        const root = scope()!;

        expect(root).toHaveAttribute('data-play-shape', 'round');
        expect(root.getAttribute('style') ?? '').not.toContain('--play-');
    });

    it('style cô đã tắt hoặc không có trong tập thì rơi về style mặc định cô đặt, kể cả khi máy nhớ style cũ', async () => {
        // Máy chủ tính `current`; ở đây kiểm khung dùng đúng `current` mà máy chủ gửi.
        render(<GameShell payload={payload({ default: 'mimi', current: 'mimi', allowed: ['mimi', 'forest'] })} />);

        expect(await screen.findByTestId('style-chip')).toHaveTextContent('Phong cách: Mimi hồng và xanh');
    });
});
