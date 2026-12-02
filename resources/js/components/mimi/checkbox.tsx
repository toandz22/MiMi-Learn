import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/lib/utils';

export type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
    /** Nhãn; có thể chứa liên kết (vd. "Tôi đồng ý với Điều khoản"). */
    label: ReactNode;
    error?: string;
};

/**
 * Hộp kiểm: ô 24px nhưng cả dòng nhãn bấm được (cao tối thiểu 44px cho ngón tay).
 * Dùng `<input type="checkbox">` thật nên bàn phím và trình đọc màn hình hoạt động sẵn.
 */
export function Checkbox({ label, error, id, className, ...props }: CheckboxProps) {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
        <div className={cn('flex flex-col gap-1', className)}>
            <label htmlFor={inputId} className="text-mimi-text flex min-h-11 cursor-pointer items-center gap-3 text-base font-bold">
                <input
                    id={inputId}
                    type="checkbox"
                    data-slot="mimi-checkbox"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    className="mimi-focus accent-mimi-pink border-mimi-field-border aria-[invalid=true]:border-mimi-wrong size-6 shrink-0 cursor-pointer rounded-md border-2"
                    {...props}
                />
                <span>{label}</span>
            </label>
            {error && (
                <p id={`${inputId}-error`} className="text-mimi-wrong-ink text-sm font-bold">
                    {error}
                </p>
            )}
        </div>
    );
}
