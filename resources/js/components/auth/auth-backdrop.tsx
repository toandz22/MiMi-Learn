import { type CSSProperties } from 'react';

import { cn } from '@/lib/utils';
import { ShapeSvg } from './auth-decor';

const sparkles = [
    { kind: 'star', className: 'top-[9%] left-[10%] size-5 text-mimi-star', animation: 'animate-mimi-twinkle', delay: 0.3 },
    { kind: 'heart', className: 'top-[18%] right-[9%] size-5 text-mimi-pink', animation: 'animate-mimi-float', delay: 1 },
    { kind: 'star', className: 'bottom-[14%] right-[14%] size-4 text-mimi-teal', animation: 'animate-mimi-twinkle', delay: 1.7 },
    { kind: 'heart', className: 'bottom-[20%] left-[8%] size-4 text-mimi-pink', animation: 'animate-mimi-float', delay: 2.4 },
] as const;

/**
 * Nền mềm cho nửa phải: hai đốm màu hồng/xanh ngọc nhạt trôi rất chậm và vài hình nhỏ.
 * Cố ý nhạt và thưa: đây là chỗ cô gõ chữ, không được làm rối mắt. Chỉ trang trí (aria-hidden).
 */
export default function AuthBackdrop() {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="animate-mimi-drift bg-mimi-pink-50 absolute -top-24 -right-20 size-80 rounded-full blur-2xl" />
            <span
                className="animate-mimi-drift bg-mimi-teal-50 absolute -bottom-28 -left-24 size-72 rounded-full blur-2xl"
                style={{ animationDelay: '-7s' } as CSSProperties}
            />
            {sparkles.map((sparkle, i) => (
                <span
                    key={i}
                    className={cn('absolute block', sparkle.className, sparkle.animation)}
                    style={{ animationDelay: `${sparkle.delay}s` } as CSSProperties}
                >
                    <ShapeSvg kind={sparkle.kind} />
                </span>
            ))}
        </div>
    );
}
