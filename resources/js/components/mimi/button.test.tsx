import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './button';

describe('Button', () => {
    it('nút chính hồng dùng chữ mimi-ink, không dùng chữ trắng', () => {
        render(<Button>Tiếp tục</Button>);

        const cls = screen.getByRole('button', { name: 'Tiếp tục' }).className;
        expect(cls).toContain('bg-mimi-pink');
        expect(cls).toContain('text-mimi-ink');
        expect(cls).not.toContain('text-white');
    });

    it('nút phụ là xanh ngọc', () => {
        render(<Button variant="secondary">Nghe lại</Button>);
        expect(screen.getByRole('button').className).toContain('bg-mimi-teal');
    });

    it('mặc định type="button" để không vô tình submit form', () => {
        render(<Button>OK</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    });

    it('bị khóa thì không bấm được', async () => {
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                OK
            </Button>,
        );
        await userEvent.click(screen.getByRole('button'));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('asChild: vẽ nút lên thẻ <a>', () => {
        render(
            <Button asChild>
                <a href="/lop">Lớp học</a>
            </Button>,
        );
        const link = screen.getByRole('link', { name: 'Lớp học' });
        expect(link).toHaveAttribute('href', '/lop');
        expect(link.className).toContain('bg-mimi-pink');
    });
});
