import { type SelectOption } from '@/components/mimi';
import { lang } from '@/lang';

export type AgeBandValue = keyof typeof lang.teacher.ageBand;

/** Nhãn nhóm tuổi; giá trị lạ (dữ liệu cũ) hiện nguyên mã thay vì để trống. */
export function ageBandLabel(value: string | null): string {
    if (value === null) return '';
    return lang.teacher.ageBand[value as AgeBandValue] ?? value;
}

/** Đủ các lựa chọn cho <select> thật. */
export function ageBandOptions(values: string[]): SelectOption[] {
    return values.map((value) => ({ value, label: ageBandLabel(value) }));
}
