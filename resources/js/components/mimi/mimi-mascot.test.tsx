import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MimiMascot, type MimiMood } from './mimi-mascot';

const moods: MimiMood[] = ['idle', 'happy', 'sad', 'cheer', 'sleep'];

describe('MimiMascot', () => {
    it.each(moods)('biểu cảm %s có mô tả cho trình đọc màn hình', (mood) => {
        render(<MimiMascot mood={mood} />);

        const svg = screen.getByRole('img');
        expect(svg).toHaveAttribute('data-mood', mood);
        expect(svg).toHaveAccessibleName();
    });

    it('mặc định là idle, cho ghi đè nhãn', () => {
        render(<MimiMascot label="Mèo Mimi" />);
        expect(screen.getByRole('img', { name: 'Mèo Mimi' })).toHaveAttribute('data-mood', 'idle');
    });

    it('animated=false thì không gắn class animation', () => {
        const { container } = render(<MimiMascot mood="happy" animated={false} />);
        expect(container.innerHTML).not.toContain('animate-mimi');
    });
});
