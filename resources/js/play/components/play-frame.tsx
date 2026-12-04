import { Star } from 'lucide-react';
import { type ReactNode } from 'react';

import { SCENERY } from '../styles/scenery';
import { usePlayStyle } from '../styles/style-scope';

/** Ngôi sao vàng của canvas (viền vàng đậm), dùng ở nền trang trí và chỗ cần sao nhỏ. */
export function StarIcon({ size, className }: { size: number; className?: string }) {
    return (
        <Star
            width={size}
            height={size}
            className={className}
            fill="#ffc93c"
            stroke="#e0a100"
            strokeWidth={1.6}
            strokeLinejoin="round"
            aria-hidden="true"
        />
    );
}

/** Vòng tròn trôi và sao lấp lánh ở nền (theo canvas). Chỉ trang trí; công tắc Hiệu ứng tắt thì CSS dừng chuyển động. */
export function Backdrop() {
    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden" data-testid="play-backdrop">
            <div className="animate-mimi-float absolute top-[14%] -left-8 size-[110px] rounded-full bg-white opacity-55 lg:top-[19%] lg:-left-14 lg:size-[200px]" />
            <div className="animate-mimi-float bg-mimi-pink-50 absolute top-[36%] -right-6 size-[90px] rounded-full opacity-80 [animation-delay:-1.5s] lg:top-[40%] lg:-right-12 lg:size-[170px]" />
            <div className="animate-mimi-float absolute bottom-[13%] left-[8%] size-[60px] rounded-full bg-white opacity-50 [animation-delay:-2.5s] lg:bottom-[4%] lg:left-[30%] lg:size-[90px]" />
            <div className="animate-mimi-twinkle absolute top-[12%] left-[74%] lg:top-[13%] lg:left-[70%]">
                <StarIcon size={22} />
            </div>
            <div className="animate-mimi-twinkle absolute top-[50%] left-[9%] [animation-delay:-1s] lg:top-[71%] lg:left-[4%]">
                <StarIcon size={16} />
            </div>
            <div className="animate-mimi-twinkle absolute top-[66%] left-[85%] [animation-delay:-0.5s] lg:top-[78%] lg:left-[92%]">
                <StarIcon size={20} />
            </div>
            <div className="animate-mimi-twinkle absolute top-[89%] left-[49%] hidden [animation-delay:-1.6s] lg:block">
                <StarIcon size={18} />
            </div>
        </div>
    );
}

/**
 * Khung bố cục chung của F3, F4, F8 (canvas): nền xanh ngọc nhạt có hình trang trí (hoặc cảnh nền của style, P1.10), đầu màn, rồi phần thân do từng màn tự bố trí
 * (vị trí Mimi khác nhau giữa điện thoại và laptop nên khung không ép cột).
 */
export function PlayFrame({ header, notice, children }: { header: ReactNode; notice?: ReactNode; children: ReactNode }) {
    // Style (P1.10) có cảnh nền riêng thì dùng cảnh đó; không thì vòng tròn và sao của Mimi.
    const Scenery = SCENERY[usePlayStyle().scenery ?? ''] ?? Backdrop;

    return (
        <div className="play-frame bg-mimi-play-bg text-mimi-text relative isolate min-h-dvh overflow-x-hidden">
            <Scenery />
            <div className="relative z-[1] mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-3 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] lg:gap-5 lg:px-16 lg:pt-6 lg:pb-9">
                {header}
                {notice && <div className="flex flex-col gap-2">{notice}</div>}
                {children}
            </div>
        </div>
    );
}
