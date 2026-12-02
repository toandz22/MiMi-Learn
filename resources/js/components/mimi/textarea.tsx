import { type ComponentProps, useId } from 'react';

import { cn } from '@/lib/utils';
import { describedBy, Field, fieldControlClass } from './field';

export type TextareaProps = ComponentProps<'textarea'> & {
    label: string;
    hideLabel?: boolean;
    hint?: string;
    /** Lỗi nhiều dòng được giữ nguyên xuống dòng. */
    error?: string;
};

/** Ô nhập nhiều dòng, cùng kiểu với Input (viền 2px, bo 18px). Luôn có nhãn gắn `for`. */
export function Textarea({ label, hideLabel, hint, error, id, className, rows = 8, ...props }: TextareaProps) {
    const autoId = useId();
    const textareaId = id ?? autoId;

    return (
        <Field id={textareaId} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
            <textarea
                id={textareaId}
                data-slot="mimi-textarea"
                rows={rows}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(textareaId, hint, error)}
                className={cn(fieldControlClass, 'h-auto min-h-32 resize-y py-3 leading-relaxed')}
                {...props}
            />
        </Field>
    );
}
