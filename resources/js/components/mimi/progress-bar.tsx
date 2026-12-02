import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export type ProgressBarProps = Omit<ComponentProps<'div'>, 'children'> & {
    value: number;
    max?: number;
    /** Nhãn cho trình đọc màn hình, vd. "Tiến độ bài học". Bắt buộc. */
    label: string;
    tone?: 'pink' | 'teal';
    /** Chữ hiển thị bên phải, vd. "3/10". */
    valueText?: string;
};

/** Thanh tiến độ (đặt trên cùng màn chơi). */
export function ProgressBar({ value, max = 100, label, tone = 'pink', valueText, className, ...props }: ProgressBarProps) {
    const safeMax = max > 0 ? max : 100;
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = (clamped / safeMax) * 100;

    return (
        <div className={cn('flex items-center gap-3', className)} {...props}>
            <div
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={safeMax}
                aria-valuenow={clamped}
                aria-valuetext={valueText}
                className="rounded-mimi-pill border-mimi-pink-border bg-mimi-pink-50 h-4 flex-1 overflow-hidden border-2"
            >
                <div
                    data-slot="mimi-progress-fill"
                    className={cn('rounded-mimi-pill h-full transition-[width] duration-300', tone === 'pink' ? 'bg-mimi-pink' : 'bg-mimi-teal')}
                    style={{ width: `${percent}%` }}
                />
            </div>
            {valueText && <span className="text-mimi-text min-w-10 text-right text-sm font-extrabold">{valueText}</span>}
        </div>
    );
}
