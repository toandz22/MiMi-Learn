import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox } from './checkbox';

describe('Checkbox', () => {
    it('có nhãn gắn với ô, bấm vào nhãn thì đổi trạng thái', async () => {
        const onChange = vi.fn();
        render(<Checkbox label="Ghi nhớ đăng nhập" checked={false} onChange={onChange} />);

        await userEvent.click(screen.getByText('Ghi nhớ đăng nhập'));

        expect(screen.getByRole('checkbox', { name: 'Ghi nhớ đăng nhập' })).toBeInTheDocument();
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('báo lỗi: aria-invalid và gắn mô tả lỗi', () => {
        render(<Checkbox label="Tôi đồng ý" error="Cô cần đồng ý để tiếp tục." />);

        const box = screen.getByRole('checkbox');
        expect(box).toHaveAttribute('aria-invalid', 'true');
        expect(box).toHaveAccessibleDescription('Cô cần đồng ý để tiếp tục.');
    });

    it('nhãn có thể chứa nội dung khác chữ thường', () => {
        render(
            <Checkbox
                label={
                    <>
                        Tôi đồng ý với <strong>Điều khoản</strong>
                    </>
                }
            />,
        );

        expect(screen.getByRole('checkbox', { name: 'Tôi đồng ý với Điều khoản' })).toBeInTheDocument();
    });
});
