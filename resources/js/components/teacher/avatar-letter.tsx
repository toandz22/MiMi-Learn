import { cn } from '@/lib/utils';

const sizes = {
    sm: 'size-9 text-base',
    md: 'size-11 text-lg',
} as const;

/** Avatar chữ cái đầu (không dùng ảnh: bé không có ảnh). Chữ mimi-ink trên nền hồng đủ tương phản. */
export function Avatar({ name, size = 'sm', className }: { name: string; size?: keyof typeof sizes; className?: string }) {
    const initial = [...name.trim()][0]?.toUpperCase() ?? '?';

    return (
        <span
            aria-hidden="true"
            className={cn('bg-mimi-pink text-mimi-ink inline-grid shrink-0 place-items-center rounded-full font-extrabold', sizes[size], className)}
        >
            {initial}
        </span>
    );
}
