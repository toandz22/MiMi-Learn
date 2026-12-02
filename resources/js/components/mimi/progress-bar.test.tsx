import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProgressBar } from './progress-bar';

describe('ProgressBar', () => {
    it('báo giá trị cho trình đọc màn hình và vẽ đúng phần trăm', () => {
        render(<ProgressBar label="Tiến độ" value={3} max={10} valueText="3/10" />);

        const bar = screen.getByRole('progressbar', { name: 'Tiến độ' });
        expect(bar).toHaveAttribute('aria-valuenow', '3');
        expect(bar).toHaveAttribute('aria-valuemax', '10');
        expect(bar.querySelector('[data-slot="mimi-progress-fill"]')).toHaveStyle({ width: '30%' });
    });

    it('kẹp giá trị trong khoảng 0..max', () => {
        const { rerender } = render(<ProgressBar label="Tiến độ" value={-5} />);
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

        rerender(<ProgressBar label="Tiến độ" value={250} />);
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    });
});
