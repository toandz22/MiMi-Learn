import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Dòng báo nhẹ về giọng đọc (không chặn, không đỏ). Không hiện gì khi không có thông báo. */
export function SpeechNotice({ message, className, children }: { message: string | null; className?: string; children?: ReactNode }) {
    return (
        // aria-live luôn có mặt để trình đọc màn hình đọc được thông báo xuất hiện sau.
        <div role="status" aria-live="polite" className={cn(message || children ? 'block' : 'hidden', className)}>
            {message && (
                <p
                    data-slot="speech-notice"
                    className="rounded-mimi-field border-mimi-pink-border bg-mimi-pink-50 text-mimi-text border-2 px-4 py-3 text-sm font-semibold"
                >
                    {message}
                </p>
            )}
            {children}
        </div>
    );
}
