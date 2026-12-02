import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const cardVariants = cva('rounded-mimi-card border-mimi-pink-border text-mimi-text shadow-mimi-card', {
    variants: {
        tone: {
            white: 'bg-white',
            pink: 'bg-mimi-pink-50',
            teal: 'bg-mimi-teal-50',
        },
        /** `bold` = viền 4px như thẻ trong màn chơi; mặc định 2px như màn cô giáo. */
        border: {
            thin: 'border-2',
            bold: 'border-4',
        },
        padding: {
            none: 'p-0',
            md: 'p-5 sm:p-6',
            lg: 'p-6 sm:p-8',
        },
    },
    defaultVariants: { tone: 'white', border: 'thin', padding: 'md' },
});

export type CardProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>;

export function Card({ className, tone, border, padding, ...props }: CardProps) {
    return <div data-slot="mimi-card" className={cn(cardVariants({ tone, border, padding }), className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
    return <h3 className={cn('text-mimi-text text-xl font-extrabold', className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
    return <p className={cn('text-mimi-text-muted mt-1 text-base', className)} {...props} />;
}
