import { useState } from 'react';

import { cn } from '@/lib/utils';

/**
 * Hình một ô/thẻ. Hình hỏng hoặc chưa có thì hiện chữ (nghĩa), ô vẫn chạm được: không bao giờ treo vì hình.
 * `className` đặt cỡ hình; chữ thay thế là `label`.
 */
export function OptionImage({ url, label, className }: { url: string | null | undefined; label: string; className?: string }) {
    const [broken, setBroken] = useState(false);

    if (!url || broken) {
        return (
            <span aria-hidden="true" className="text-mimi-text-muted px-3 text-center text-lg font-extrabold">
                {label}
            </span>
        );
    }

    return (
        <img
            src={url}
            alt=""
            draggable={false}
            decoding="async"
            onError={() => setBroken(true)}
            className={cn('object-contain select-none', className)}
        />
    );
}
