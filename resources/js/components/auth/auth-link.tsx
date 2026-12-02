import { Link } from '@inertiajs/react';
import { type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Liên kết trong các màn vào hệ thống: tím hồng đậm, gạch chân, vùng bấm đủ lớn. */
export default function AuthLink({ className, ...props }: ComponentProps<typeof Link>) {
    return (
        <Link
            className={cn('mimi-focus text-mimi-link hover:text-mimi-link-hover rounded-sm font-extrabold underline underline-offset-4', className)}
            {...props}
        />
    );
}
