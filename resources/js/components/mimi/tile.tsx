import { cva } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';
import { mimiLabels } from './labels';

/** Bốn trạng thái của ô đáp án: mặc định, chọn, đúng (xanh ngọc), sai (đỏ). */
export type TileState = 'default' | 'selected' | 'correct' | 'wrong';

const tileVariants = cva(
    [
        'mimi-focus relative flex min-h-[100px] min-w-[100px] cursor-pointer items-center justify-center rounded-mimi-tile border-4 p-3',
        'text-center text-xl font-extrabold select-none',
        'transition-[transform,box-shadow,background-color,border-color] duration-100',
        'enabled:hover:-translate-y-0.5 enabled:active:translate-y-1 enabled:active:shadow-none',
        'disabled:cursor-default',
    ],
    {
        variants: {
            state: {
                default: 'border-mimi-pink-border bg-white text-mimi-text shadow-mimi-tile',
                selected: 'border-mimi-pink bg-mimi-pink-50 text-mimi-ink shadow-mimi-tile-selected',
                correct: 'animate-mimi-alive border-mimi-teal bg-mimi-teal-50 text-mimi-teal-ink shadow-mimi-tile-correct',
                wrong: 'animate-mimi-shake border-mimi-wrong bg-mimi-wrong-bg text-mimi-wrong-ink shadow-mimi-tile-wrong',
            },
        },
        defaultVariants: { state: 'default' },
    },
);

export type TileProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
    state?: TileState;
    /** Chữ cho trình đọc màn hình ở trạng thái đúng/sai/chọn. Mặc định lấy từ `mimiLabels`. */
    stateLabels?: Partial<Record<Exclude<TileState, 'default'>, string>>;
    /** Class thêm cho huy hiệu ✓/✕ ở góc (vd. màn chơi cần huy hiệu to hơn). */
    badgeClassName?: string;
};

/**
 * Ô đáp án. Màu KHÔNG phải cách duy nhất báo đúng/sai: ô đúng có dấu ✓, ô sai có dấu ✕ và rung,
 * và trình đọc màn hình nghe được chữ "Đúng"/"Sai".
 */
export function Tile({ state = 'default', stateLabels, badgeClassName, className, children, type = 'button', ...props }: TileProps) {
    const labels = {
        selected: stateLabels?.selected ?? mimiLabels.tileSelected,
        correct: stateLabels?.correct ?? mimiLabels.tileCorrect,
        wrong: stateLabels?.wrong ?? mimiLabels.tileWrong,
    };

    return (
        <button
            data-slot="mimi-tile"
            data-state={state}
            type={type}
            aria-pressed={state !== 'default'}
            className={cn(tileVariants({ state }), className)}
            {...props}
        >
            {children}
            {state === 'correct' && (
                <span
                    aria-hidden="true"
                    className={cn(
                        'bg-mimi-teal text-mimi-text shadow-mimi-card absolute -top-3 -right-3 grid size-8 place-items-center rounded-full',
                        badgeClassName,
                    )}
                >
                    <Check className="size-5" strokeWidth={3.5} />
                </span>
            )}
            {state === 'wrong' && (
                <span
                    aria-hidden="true"
                    className={cn(
                        'bg-mimi-wrong shadow-mimi-card absolute -top-3 -right-3 grid size-8 place-items-center rounded-full text-white',
                        badgeClassName,
                    )}
                >
                    <X className="size-5" strokeWidth={3.5} />
                </span>
            )}
            {/* Dấu cách nằm NGOÀI span để trình đọc màn hình đọc "cat Đúng" chứ không dính thành "catĐúng" */}
            {state !== 'default' && ' '}
            {state !== 'default' && <span className="sr-only">{labels[state]}</span>}
        </button>
    );
}
