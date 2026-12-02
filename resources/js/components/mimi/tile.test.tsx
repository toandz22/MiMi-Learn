import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Tile } from './tile';

describe('Tile', () => {
    it('mặc định: chưa chọn, không có dấu đúng/sai', () => {
        render(<Tile>cat</Tile>);

        const tile = screen.getByRole('button', { name: 'cat' });
        expect(tile).toHaveAttribute('data-state', 'default');
        expect(tile).toHaveAttribute('aria-pressed', 'false');
        expect(screen.queryByText('Đúng')).not.toBeInTheDocument();
        expect(screen.queryByText('Sai')).not.toBeInTheDocument();
    });

    it('đổi trạng thái: mặc định → chọn → đúng → sai', () => {
        const { rerender } = render(<Tile state="default">cat</Tile>);
        const tile = () => screen.getByRole('button');

        rerender(<Tile state="selected">cat</Tile>);
        expect(tile()).toHaveAttribute('data-state', 'selected');
        expect(tile()).toHaveAttribute('aria-pressed', 'true');
        expect(tile()).toHaveAccessibleName('cat Đã chọn');

        rerender(<Tile state="correct">cat</Tile>);
        expect(tile()).toHaveAttribute('data-state', 'correct');
        expect(tile()).toHaveAccessibleName('cat Đúng');

        rerender(<Tile state="wrong">cat</Tile>);
        expect(tile()).toHaveAttribute('data-state', 'wrong');
        expect(tile()).toHaveAccessibleName('cat Sai');
    });

    it('đúng = xanh ngọc, sai = đỏ (dùng token màu, kèm dấu hiệu không phải màu)', () => {
        const { rerender } = render(<Tile state="correct">cat</Tile>);
        expect(screen.getByRole('button').className).toContain('border-mimi-teal');
        expect(screen.getByRole('button').querySelector('svg')).not.toBeNull();

        rerender(<Tile state="wrong">cat</Tile>);
        expect(screen.getByRole('button').className).toContain('border-mimi-wrong');
        expect(screen.getByRole('button').querySelector('svg')).not.toBeNull();
    });

    it('cho ghi đè chữ trạng thái', () => {
        render(
            <Tile state="correct" stateLabels={{ correct: 'Correct' }}>
                cat
            </Tile>,
        );
        expect(screen.getByRole('button')).toHaveAccessibleName('cat Correct');
    });

    it('bấm thì gọi onClick; bị khóa thì không gọi', async () => {
        const onClick = vi.fn();
        const { rerender } = render(<Tile onClick={onClick}>cat</Tile>);

        await userEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);

        rerender(
            <Tile onClick={onClick} disabled>
                cat
            </Tile>,
        );
        await userEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
