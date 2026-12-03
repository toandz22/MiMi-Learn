import { router } from '@inertiajs/react';
import { useEffect } from 'react';

const INTERVAL_MS = 2500;
/** Thôi hỏi lại sau ~2 phút (queue chưa chạy thì không hỏi mãi). */
const MAX_TRIES = 48;

/**
 * Khi có từ đang "xử lý ảnh" (P1.05), hỏi lại máy chủ vài giây một lần để hình hiện ngay khi xong.
 * Chỉ tải lại các prop trong `only`, không tải lại cả trang.
 */
export function useImageProcessingPoll(active: boolean, only: string[]): void {
    const key = only.join(',');

    useEffect(() => {
        if (!active) return;

        let tries = 0;
        const timer = window.setInterval(() => {
            tries += 1;
            if (tries > MAX_TRIES) {
                window.clearInterval(timer);

                return;
            }
            router.reload({ only: key.split(',') });
        }, INTERVAL_MS);

        return () => window.clearInterval(timer);
    }, [active, key]);
}
