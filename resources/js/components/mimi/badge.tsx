import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center gap-1 rounded-mimi-pill px-3 py-1 text-sm font-extrabold whitespace-nowrap', {
    variants: {
        tone: {
            pink: 'bg-mimi-pink-50 text-mimi-link-hover',
            solid: 'bg-mimi-pink text-mimi-ink',
            teal: 'bg-mimi-teal-50 text-mimi-teal-ink',
            wrong: 'bg-mimi-wrong-bg text-mimi-wrong-ink',
            star: 'bg-mimi-star text-mimi-ink',
            neutral: 'bg-mimi-gray-100 text-mimi-gray-700',
        },
    },
    defaultVariants: { tone: 'pink' },
});

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

/** Chip/nhãn: bo tròn, 14px/800. */
export function Badge({ className, tone, ...props }: BadgeProps) {
    return <span data-slot="mimi-badge" className={cn(badgeVariants({ tone }), className)} {...props} />;
}
