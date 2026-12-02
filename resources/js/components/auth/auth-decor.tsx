import { type CSSProperties } from 'react';

import { cn } from '@/lib/utils';

type ShapeKind = 'star' | 'heart' | 'bubble' | 'cloud';

type Shape = {
    kind: ShapeKind;
    /** Vị trí và cỡ (class Tailwind). */
    className: string;
    /** Màu lấy từ token (text-*), vẽ bằng fill-current. */
    color: string;
    animation: string;
    delay: number;
    /** Chỉ hiện ở laptop (nửa trái đủ rộng). Mặc định hiện cả điện thoại. */
    desktopOnly?: boolean;
};

const shapes: Shape[] = [
    // Điện thoại: vài ngôi sao nhỏ lấp lánh ở dải trên đầu.
    { kind: 'star', className: 'top-2 right-24 size-3.5', color: 'text-mimi-star', animation: 'animate-mimi-twinkle', delay: 0 },
    { kind: 'heart', className: 'top-6 right-10 size-4', color: 'text-mimi-pink', animation: 'animate-mimi-float', delay: 0.4 },
    { kind: 'star', className: 'top-3 right-4 size-3', color: 'text-mimi-pink', animation: 'animate-mimi-twinkle', delay: 1.1 },
    // Laptop: nhiều hình hơn rải khắp nửa trái.
    { kind: 'cloud', className: 'top-[16%] right-[8%] w-24', color: 'text-white', animation: 'animate-mimi-drift', delay: 0, desktopOnly: true },
    { kind: 'cloud', className: 'bottom-[22%] left-[4%] w-16', color: 'text-white', animation: 'animate-mimi-drift', delay: 3, desktopOnly: true },
    {
        kind: 'star',
        className: 'top-[10%] left-[48%] size-7',
        color: 'text-mimi-star',
        animation: 'animate-mimi-twinkle',
        delay: 0.6,
        desktopOnly: true,
    },
    {
        kind: 'star',
        className: 'bottom-[12%] right-[14%] size-5',
        color: 'text-mimi-star',
        animation: 'animate-mimi-twinkle',
        delay: 1.6,
        desktopOnly: true,
    },
    {
        kind: 'heart',
        className: 'top-[34%] right-[5%] size-6',
        color: 'text-mimi-pink',
        animation: 'animate-mimi-float',
        delay: 0.8,
        desktopOnly: true,
    },
    {
        kind: 'heart',
        className: 'bottom-[30%] left-[44%] size-5',
        color: 'text-mimi-pink',
        animation: 'animate-mimi-float',
        delay: 2.2,
        desktopOnly: true,
    },
    {
        kind: 'bubble',
        className: 'top-[43%] left-[53%] size-7',
        color: 'text-mimi-teal',
        animation: 'animate-mimi-float',
        delay: 1.4,
        desktopOnly: true,
    },
    {
        kind: 'bubble',
        className: 'bottom-[8%] left-[30%] size-5',
        color: 'text-mimi-pink',
        animation: 'animate-mimi-float',
        delay: 2.8,
        desktopOnly: true,
    },
    {
        kind: 'bubble',
        className: 'bottom-[44%] right-[2%] size-4',
        color: 'text-mimi-teal',
        animation: 'animate-mimi-twinkle',
        delay: 0.2,
        desktopOnly: true,
    },
];

export function ShapeSvg({ kind }: { kind: ShapeKind }) {
    switch (kind) {
        case 'star':
            return (
                <svg viewBox="0 0 24 24" className="size-full fill-current">
                    <path d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17l-6 3.3 1.3-6.6L2.4 9.1l6.7-.8z" strokeLinejoin="round" />
                </svg>
            );
        case 'heart':
            return (
                <svg viewBox="0 0 24 24" className="size-full fill-current">
                    <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 5 6.3 5c2 0 3.6 1.1 4.4 2.6l1.3 1.9 1.3-1.9C14.1 6.1 15.7 5 17.7 5c3.3 0 5.4 3.3 3.9 6.7C19.5 16.4 12 21 12 21z" />
                </svg>
            );
        case 'bubble':
            return (
                <svg viewBox="0 0 24 24" className="size-full">
                    <circle cx="12" cy="12" r="9" className="fill-current opacity-40" />
                    <circle cx="8.5" cy="8.5" r="2.5" fill="white" opacity="0.85" />
                </svg>
            );
        case 'cloud':
            return (
                <svg viewBox="0 0 64 32" className="size-full fill-current opacity-80">
                    <path d="M16 30a10 10 0 0 1-1.6-19.9A14 14 0 0 1 41 8.5 11 11 0 0 1 50 30z" />
                </svg>
            );
    }
}

/**
 * Lớp trang trí bay lơ lửng cho nửa trái các màn vào hệ thống: sao, tim, bong bóng, mây.
 * Chỉ để ngắm: aria-hidden, không bắt chuột. Người dùng bật "giảm chuyển động" thì CSS toàn cục tự đứng yên.
 * Đặt trong phần tử `relative overflow-hidden`.
 */
export default function AuthDecor() {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {shapes.map((shape, i) => (
                <span
                    key={i}
                    data-slot="auth-decor"
                    className={cn('absolute block', shape.className, shape.color, shape.animation, shape.desktopOnly && 'hidden lg:block')}
                    style={{ animationDelay: `${shape.delay}s` } as CSSProperties}
                >
                    <ShapeSvg kind={shape.kind} />
                </span>
            ))}
        </div>
    );
}
