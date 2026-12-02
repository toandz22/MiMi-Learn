import { describe, expect, it } from 'vitest';

import { contrastRatio, wcagLevel } from './contrast';
import { contrastPairs, resolveHex } from './mimi-tokens';

describe('contrastRatio', () => {
    it('đen/trắng = 21, cùng màu = 1', () => {
        expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
        expect(contrastRatio('#dc71a5', '#dc71a5')).toBeCloseTo(1, 5);
    });

    it('không phụ thuộc thứ tự chữ/nền', () => {
        expect(contrastRatio('#3d0f26', '#dc71a5')).toBeCloseTo(contrastRatio('#dc71a5', '#3d0f26'), 10);
    });

    it('nhận mã 3 ký tự và không phân biệt hoa thường', () => {
        expect(contrastRatio('#FFF', '#000')).toBeCloseTo(21, 5);
    });

    it('báo lỗi khi mã màu sai', () => {
        expect(() => contrastRatio('xanh', '#fff')).toThrow();
    });
});

describe('quy tắc tương phản của Mimi', () => {
    it('chữ mimi-ink trên nền hồng đạt AA (≥ 4,5)', () => {
        const ratio = contrastRatio(resolveHex('mimi-ink'), resolveHex('mimi-pink'));
        expect(ratio).toBeGreaterThanOrEqual(4.5);
        expect(wcagLevel(ratio)).not.toBe('fail');
    });

    it('chữ trắng trên nền hồng KHÔNG đạt AA cho chữ thường (nên bị cấm)', () => {
        expect(contrastRatio('#ffffff', resolveHex('mimi-pink'))).toBeLessThan(4.5);
    });

    it('mọi cặp được phép trong trang mẫu đều đạt ngưỡng của nó', () => {
        for (const pair of contrastPairs.filter((p) => !p.forbidden)) {
            const ratio = contrastRatio(resolveHex(pair.foreground), resolveHex(pair.background));
            expect(ratio, `${pair.foreground} / ${pair.background}: ${pair.usage}`).toBeGreaterThanOrEqual(pair.large ? 3 : 4.5);
        }
    });

    it('mọi cặp cấm dùng đúng là không đạt AA chữ thường', () => {
        for (const pair of contrastPairs.filter((p) => p.forbidden)) {
            expect(contrastRatio(resolveHex(pair.foreground), resolveHex(pair.background))).toBeLessThan(4.5);
        }
    });
});
