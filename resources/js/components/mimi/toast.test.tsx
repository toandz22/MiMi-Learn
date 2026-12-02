import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ToastProvider, useToast } from './toast';

function Trigger({ tone }: { tone?: 'info' | 'success' | 'error' }) {
    const { toast } = useToast();
    return <button onClick={() => toast({ title: 'Đã lưu', tone })}>Bắn</button>;
}

afterEach(() => {
    vi.useRealTimers();
});

describe('Toast', () => {
    it('hiện thông báo rồi tự đóng sau 4 giây', () => {
        vi.useFakeTimers();
        render(
            <ToastProvider>
                <Trigger />
            </ToastProvider>,
        );

        act(() => screen.getByRole('button', { name: 'Bắn' }).click());
        expect(screen.getByRole('status')).toHaveTextContent('Đã lưu');

        act(() => {
            vi.advanceTimersByTime(4100);
        });
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('lỗi dùng role="alert"; đóng được bằng nút', async () => {
        render(
            <ToastProvider>
                <Trigger tone="error" />
            </ToastProvider>,
        );

        await userEvent.click(screen.getByRole('button', { name: 'Bắn' }));
        expect(screen.getByRole('alert')).toHaveTextContent('Đã lưu');

        await userEvent.click(screen.getByRole('button', { name: 'Đóng thông báo' }));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
