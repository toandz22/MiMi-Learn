import { useEffect, useMemo, useState } from 'react';

import { StarIcon } from './play-frame';

const COLORS = [
    'var(--color-mimi-pink)',
    'var(--color-mimi-teal)',
    'var(--color-mimi-star)',
    '#ffffff',
    'var(--color-mimi-ink)',
    'var(--color-mimi-pink-50)',
];
const PIECES = 30;
const DURATION_MS = 2200;

/** Máy bật "giảm chuyển động" thì không bắn confetti (ngoài việc CSS đã tắt animation). */
export function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 30 mảnh giấy rơi (hồng, xanh ngọc, vàng, trắng, tím, hồng nhạt; 1,8s) và 5 ngôi sao bay lên (canvas). Mỗi lần `burst` tăng là một đợt mới.
 * Chỉ CSS (không canvas, không thư viện) để nhẹ cho máy yếu. Không chắn thao tác chạm.
 */
export function Confetti({ burst, enabled }: { burst: number; enabled: boolean }) {
    const [visibleBurst, setVisibleBurst] = useState(0);

    useEffect(() => {
        if (burst === 0 || !enabled || prefersReducedMotion()) return;
        setVisibleBurst(burst);
        const timer = setTimeout(() => setVisibleBurst(0), DURATION_MS);

        return () => clearTimeout(timer);
    }, [burst, enabled]);

    // Vị trí/độ trễ/xoay ngẫu nhiên, tính một lần cho mỗi đợt.
    const pieces = useMemo(
        () =>
            Array.from({ length: PIECES }, (_, i) => ({
                left: Math.random() * 100,
                delay: Math.random() * 0.35,
                drift: (Math.random() - 0.5) * 160,
                spin: 360 + Math.random() * 540,
                size: 8 + Math.random() * 8,
                color: COLORS[i % COLORS.length],
                round: i % 3 === 0,
            })),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [visibleBurst],
    );

    if (visibleBurst === 0) return null;

    return (
        <div aria-hidden="true" data-testid="confetti" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            {pieces.map((piece, i) => (
                <span
                    key={i}
                    className="animate-mimi-confetti absolute top-0 block opacity-0"
                    style={{
                        left: `${piece.left}%`,
                        width: piece.size,
                        height: piece.size * 1.4,
                        backgroundColor: piece.color,
                        borderRadius: piece.round ? '999px' : '2px',
                        animationDelay: `${piece.delay}s`,
                        ['--x-drift' as string]: `${piece.drift}px`,
                        ['--spin' as string]: `${piece.spin}deg`,
                    }}
                />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
                <span
                    key={`star-${i}`}
                    className="animate-mimi-starfly absolute opacity-0"
                    style={{
                        left: `${28 + i * 10}%`,
                        top: '60%',
                        animationDelay: `${i * 0.08}s`,
                        ['--tx' as string]: `${120 - i * 10}px`,
                        ['--ty' as string]: `${-430 - (i % 2) * 40}px`,
                    }}
                >
                    <StarIcon size={30} />
                </span>
            ))}
        </div>
    );
}
