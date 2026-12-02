import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Select, type SelectOption } from './select';

const options: SelectOption[] = [
    { value: 'animals', label: 'Con vật' },
    { value: 'colors', label: 'Màu sắc' },
    { value: 'family', label: 'Gia đình' },
    { value: 'food', label: 'Đồ ăn' },
    { value: 'school', label: 'Trường lớp', disabled: true },
];

describe('Select', () => {
    it('là thẻ <select> thật và có đủ mọi <option>', () => {
        render(<Select label="Chủ đề" options={options} />);

        const select = screen.getByRole('combobox', { name: 'Chủ đề' });
        expect(select.tagName).toBe('SELECT');

        const rendered = within(select).getAllByRole('option');
        expect(rendered).toHaveLength(options.length);
        expect(rendered.map((o) => o.textContent)).toEqual(options.map((o) => o.label));
        expect(rendered.map((o) => (o as HTMLOptionElement).value)).toEqual(options.map((o) => o.value));
    });

    it('thêm dòng placeholder (value rỗng) lên đầu khi có placeholder', () => {
        render(<Select label="Chủ đề" options={options} placeholder="Chọn chủ đề" defaultValue="" />);

        const rendered = within(screen.getByRole('combobox')).getAllByRole('option');
        expect(rendered).toHaveLength(options.length + 1);
        expect(rendered[0]).toHaveTextContent('Chọn chủ đề');
        expect(rendered[0]).toHaveValue('');
    });

    it('giữ trạng thái disabled của option', () => {
        render(<Select label="Chủ đề" options={options} />);

        expect(screen.getByRole('option', { name: 'Trường lớp' })).toBeDisabled();
        expect(screen.getByRole('option', { name: 'Con vật' })).toBeEnabled();
    });

    it('chọn option thì đổi giá trị và gọi onChange', async () => {
        const onChange = vi.fn();
        render(<Select label="Chủ đề" options={options} defaultValue="animals" onChange={onChange} />);

        const select = screen.getByRole('combobox', { name: 'Chủ đề' });
        expect(select).toHaveValue('animals');

        await userEvent.selectOptions(select, 'food');

        expect(select).toHaveValue('food');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('nhãn gắn đúng với select, lỗi được báo bằng aria-invalid và aria-describedby', () => {
        render(<Select label="Nhóm tuổi" options={options} error="Vui lòng chọn" />);

        const select = screen.getByLabelText('Nhóm tuổi');
        expect(select).toHaveAttribute('aria-invalid', 'true');
        expect(select).toHaveAccessibleDescription('Vui lòng chọn');
    });
});
