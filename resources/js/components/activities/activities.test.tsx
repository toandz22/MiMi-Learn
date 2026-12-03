import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { type GameAvailability } from '@/lib/activity-draft';

import { GamePicker } from './game-picker';
import { StyleBlock } from './style-block';

const ORDER = ['N1', 'M6', 'M1', 'N2', 'L1'];
const ok = { available: true, reasons: [] };
const availability: GameAvailability = {
    N2: ok,
    N1: { available: false, reasons: [{ code: 'missing_images', count: 2 }] },
    M1: { available: false, reasons: [{ code: 'min_words', min: 3, count: 2 }] },
    M6: ok,
    L1: ok,
};

describe('GamePicker (D6)', () => {
    it('hiện đủ năm trò; trò không hợp bài mờ kèm lý do tiếng Việt', () => {
        render(<GamePicker order={ORDER} selected={['N2']} availability={availability} onToggle={() => {}} />);

        for (const name of ['Thẻ học từ', 'Nghe và chạm', 'Ghép cặp', 'Đúng hay sai', 'Trắc nghiệm chữ']) {
            expect(screen.getByText(name)).toBeInTheDocument();
        }
        expect(screen.getByText(/Cần từ 3 từ trở lên, bài đang có 2 từ\./)).toBeInTheDocument();
        expect(screen.getByText(/Còn 2 từ chưa có hình\./)).toBeInTheDocument();
        expect(document.querySelector('[data-game="M1"]')).toHaveAttribute('aria-disabled', 'true');
    });

    it('đổi trò bằng một chạm; bấm trò mờ không làm gì', () => {
        const onToggle = vi.fn();
        render(<GamePicker order={ORDER} selected={['N2']} availability={availability} onToggle={onToggle} />);

        fireEvent.click(document.querySelector('[data-game="M6"]')!);
        expect(onToggle).toHaveBeenCalledExactlyOnceWith('M6');

        fireEvent.click(document.querySelector('[data-game="M1"]')!);
        fireEvent.click(document.querySelector('[data-game="N1"]')!);
        expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('trò đã chọn có aria-pressed, trò chưa chọn thì không', () => {
        render(<GamePicker order={ORDER} selected={['N2', 'L1']} availability={availability} onToggle={() => {}} />);

        expect(document.querySelector('[data-game="N2"]')).toHaveAttribute('aria-pressed', 'true');
        expect(document.querySelector('[data-game="M6"]')).toHaveAttribute('aria-pressed', 'false');
    });
});

describe('StyleBlock (D6)', () => {
    const STYLES = ['mimi', 'forest'];
    const noop = { onToggleKidPick: () => {}, onDefaultChange: () => {}, onToggleStyle: () => {} };

    it('Style mặc định là <select> thật, đủ 9 lựa chọn của canvas (style chưa làm bị khóa)', () => {
        render(<StyleBlock styles={STYLES} state={{ visual_style: 'mimi', allowed_styles: ['mimi'], kid_can_pick_style: false }} {...noop} />);

        const select = screen.getByLabelText(/Style mặc định/) as HTMLSelectElement;
        expect(select.tagName).toBe('SELECT');
        expect(Array.from(select.options)).toHaveLength(9);
        expect(select.options[0].textContent).toBe('Mặc định Mimi (hồng và xanh ngọc)');
        expect(select.options[1].textContent).toBe('Rừng xanh');
        expect(select.options[1].disabled).toBe(false);
        expect(select.options[2].textContent).toBe('Đại dương (sắp có)');
        expect(select.options[2].disabled).toBe(true);
    });

    it('lưới 9 ô luôn hiện; ô có nhãn Mặc định / Bé được chọn / Không bật / Sắp có; đếm "trên 9"', () => {
        const { rerender } = render(
            <StyleBlock styles={STYLES} state={{ visual_style: 'mimi', allowed_styles: ['mimi'], kid_can_pick_style: false }} {...noop} />,
        );
        expect(screen.getByRole('switch', { name: 'Cho bé tự chọn style' })).toHaveAttribute('aria-checked', 'false');
        expect(screen.getByText('Tắt: mọi bé chơi với style mặc định.')).toBeInTheDocument();
        expect(document.querySelectorAll('[data-style]')).toHaveLength(9);
        expect(screen.getByText('Mặc định')).toBeInTheDocument();
        expect(screen.getByText('Không bật')).toBeInTheDocument();
        expect(screen.getAllByText('Sắp có')).toHaveLength(7);
        expect(screen.getByText(/Style bé được chọn: 1 trên 9/)).toBeInTheDocument();

        rerender(
            <StyleBlock styles={STYLES} state={{ visual_style: 'mimi', allowed_styles: ['mimi', 'forest'], kid_can_pick_style: true }} {...noop} />,
        );
        expect(screen.getByText('Bé được chọn')).toBeInTheDocument();
        expect(screen.getByText(/Style bé được chọn: 2 trên 9/)).toBeInTheDocument();
    });

    it('ô style mặc định không tắt được; ô khác bật/tắt được; ô "Sắp có" không làm gì', () => {
        const onToggleStyle = vi.fn();
        render(
            <StyleBlock
                styles={STYLES}
                state={{ visual_style: 'mimi', allowed_styles: ['mimi'], kid_can_pick_style: true }}
                onToggleKidPick={() => {}}
                onDefaultChange={() => {}}
                onToggleStyle={onToggleStyle}
            />,
        );

        fireEvent.click(document.querySelector('[data-style="mimi"]')!);
        expect(onToggleStyle).not.toHaveBeenCalled();
        fireEvent.click(document.querySelector('[data-style="ocean"]')!);
        expect(onToggleStyle).not.toHaveBeenCalled();
        fireEvent.click(document.querySelector('[data-style="forest"]')!);
        expect(onToggleStyle).toHaveBeenCalledExactlyOnceWith('forest');
    });

    it('khối "Bé sẽ thấy" đổi hình dạng ô theo style đang xem; có gợi ý tuổi và liên kết "Xem màn chơi mẫu của bé"', () => {
        render(
            <StyleBlock
                styles={STYLES}
                state={{ visual_style: 'mimi', allowed_styles: ['mimi'], kid_can_pick_style: false }}
                sampleHref={(code) => `/mau?style=${code}`}
                {...noop}
            />,
        );

        expect(screen.getByText('Bé sẽ thấy: Mặc định Mimi (hồng và xanh ngọc)')).toBeInTheDocument();
        expect(document.querySelectorAll('[data-shape="mimi"]')).toHaveLength(4);
        expect(screen.getByText(/bé 2–4 tuổi hợp Rừng xanh, Nông trại, Đại dương/)).toBeInTheDocument();
        expect(screen.getByTestId('style-sample-link')).toHaveAttribute('href', '/mau?style=mimi');

        fireEvent.click(document.querySelector('[data-style="forest"]')!);
        expect(screen.getByText('Bé sẽ thấy: Rừng xanh')).toBeInTheDocument();
        expect(document.querySelectorAll('[data-shape="forest"]')).toHaveLength(4);
        expect(screen.getByTestId('style-sample-link')).toHaveAttribute('href', '/mau?style=forest');
        expect(screen.getByText('Xem màn chơi mẫu của bé')).toHaveAttribute('target', '_blank');

        // Style "Sắp có" không chọn được nên cũng không có màn mẫu để xem.
        fireEvent.click(document.querySelector('[data-style="ocean"]')!);
        expect(screen.getByTestId('style-sample-link')).toHaveAttribute('href', '/mau?style=forest');
    });
});
