import { type ComponentProps, useId } from 'react';

import { cn } from '@/lib/utils';
import { describedBy, Field, fieldControlClass } from './field';

export type InputProps = ComponentProps<'input'> & {
    label: string;
    hideLabel?: boolean;
    hint?: string;
    error?: string;
};

/** Ô nhập: cao 48px, viền 2px, bo 18px. Luôn có nhãn gắn `for`. */
export function Input({ label, hideLabel, hint, error, id, className, ...props }: InputProps) {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
        <Field id={inputId} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
            <input
                id={inputId}
                data-slot="mimi-input"
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(inputId, hint, error)}
                className={cn(fieldControlClass)}
                {...props}
            />
        </Field>
    );
}
