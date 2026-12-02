import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { Modal } from './modal';

function Demo() {
    const [open, setOpen] = useState(true);
    return (
        <>
            <button onClick={() => setOpen(true)}>Mở</button>
            <Modal open={open} onOpenChange={setOpen} title="Xóa bài này?" description="Không thể hoàn tác.">
                <p>Nội dung</p>
            </Modal>
        </>
    );
}

describe('Modal', () => {
    it('có tên và mô tả cho trình đọc màn hình', () => {
        render(<Demo />);
        const dialog = screen.getByRole('dialog', { name: 'Xóa bài này?' });
        expect(dialog).toHaveAccessibleDescription('Không thể hoàn tác.');
    });

    it('đóng bằng nút Đóng và bằng phím Esc', async () => {
        render(<Demo />);

        await userEvent.click(screen.getByRole('button', { name: 'Đóng' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Mở' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
});
