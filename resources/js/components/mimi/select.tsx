import { ChevronDown } from 'lucide-react';
import { type ComponentProps, useId } from 'react';

import { cn } from '@/lib/utils';
import { describedBy, Field, fieldControlClass } from './field';

export type SelectOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

export type SelectProps = Omit<ComponentProps<'select'>, 'children'> & {
    label: string;
    /** Danh sách đầy đủ các lựa chọn: render thành các thẻ <option> thật. */
    options: SelectOption[];
    /** Dòng đầu (value rỗng), vd. "Chọn chủ đề". Không có thì không thêm dòng. */
    placeholder?: string;
    hideLabel?: boolean;
    hint?: string;
    error?: string;
};

/**
 * Dropdown là thẻ <select> HTML thật (đúng quy ước dự án): bàn phím, đọc màn hình và bộ chọn của điện thoại
 * hoạt động mặc định. Chỉ vẽ lại bề ngoài (bỏ mũi tên gốc, thêm chevron).
 */
export function Select({ label, options, placeholder, hideLabel, hint, error, id, className, ...props }: SelectProps) {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
        <Field id={selectId} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
            <div className="relative">
                <select
                    id={selectId}
                    data-slot="mimi-select"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy(selectId, hint, error)}
                    className={cn(fieldControlClass, 'cursor-pointer appearance-none pr-12 font-semibold')}
                    {...props}
                >
                    {placeholder !== undefined && <option value="">{placeholder}</option>}
                    {options.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    aria-hidden="true"
                    className="text-mimi-ink pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2"
                    strokeWidth={3}
                />
            </div>
        </Field>
    );
}
