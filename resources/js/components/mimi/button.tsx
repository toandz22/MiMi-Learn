import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/**
 * Nút 3D của Mimi. Bóng đặc phía dưới; hover nâng 2px, nhấn hạ 4px và bỏ bóng (docs/design-system.md mục 3).
 * Chữ trên nền hồng LUÔN là mimi-ink (trắng trên hồng không đủ tương phản).
 */
export const buttonVariants = cva(
    [
        'mimi-focus inline-flex cursor-pointer items-center justify-center gap-2 rounded-mimi-pill text-center font-extrabold select-none',
        'transition-[transform,box-shadow] duration-100',
        'hover:-translate-y-0.5 enabled:active:translate-y-1 enabled:active:scale-[0.98] enabled:active:shadow-none',
        'disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none disabled:hover:translate-y-0',
    ],
    {
        variants: {
            variant: {
                primary: 'bg-mimi-pink text-mimi-ink shadow-mimi-btn-pink',
                secondary: 'bg-mimi-teal text-mimi-text shadow-mimi-btn-teal',
                outline: 'border-2 border-mimi-text bg-white text-mimi-text shadow-mimi-btn-white',
                danger: 'bg-mimi-wrong text-white shadow-mimi-btn-wrong',
            },
            size: {
                lg: 'min-h-[58px] px-8 text-[19px]',
                md: 'min-h-[50px] px-6 text-[17px]',
                sm: 'min-h-[44px] px-4 text-[15px]',
            },
            fullWidth: {
                true: 'w-full',
                false: '',
            },
        },
        defaultVariants: { variant: 'primary', size: 'lg', fullWidth: false },
    },
);

export type ButtonProps = ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        /** Dùng cho link (vd. Inertia <Link>): nút vẽ lại lên thẻ con thay vì thẻ <button>. */
        asChild?: boolean;
    };

export function Button({ className, variant, size, fullWidth, asChild = false, type = 'button', ...props }: ButtonProps) {
    const Comp = asChild ? Slot : 'button';

    return (
        <Comp
            data-slot="mimi-button"
            data-variant={variant ?? 'primary'}
            type={asChild ? undefined : type}
            className={cn(buttonVariants({ variant, size, fullWidth }), className)}
            {...props}
        />
    );
}
