import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Khung chung cho Input/Select: nhãn (gắn `for`), gợi ý, lỗi. Dùng nội bộ. */
export const fieldControlClass = cn(
    'mimi-focus rounded-mimi-field border-mimi-field-border text-mimi-text block h-12 w-full border-2 bg-white px-4 text-[17px]',
    'placeholder:text-mimi-gray-500 disabled:bg-mimi-gray-100 disabled:text-mimi-gray-500 disabled:cursor-not-allowed',
    'aria-[invalid=true]:border-mimi-wrong',
);

type FieldProps = {
    id: string;
    label: string;
    /** Ẩn nhãn nhìn thấy nhưng vẫn giữ cho trình đọc màn hình. */
    hideLabel?: boolean;
    hint?: string;
    error?: string;
    className?: string;
    children: ReactNode;
};

export function Field({ id, label, hideLabel, hint, error, className, children }: FieldProps) {
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            <label htmlFor={id} className={cn('text-mimi-text text-[15px] font-extrabold', hideLabel && 'sr-only')}>
                {label}
            </label>
            {children}
            {hint && !error && (
                <p id={`${id}-hint`} className="text-mimi-text-muted text-sm">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="text-mimi-wrong-ink animate-mimi-shake text-sm font-bold whitespace-pre-line">
                    {error}
                </p>
            )}
        </div>
    );
}

export function describedBy(id: string, hint?: string, error?: string) {
    if (error) return `${id}-error`;
    if (hint) return `${id}-hint`;
    return undefined;
}
