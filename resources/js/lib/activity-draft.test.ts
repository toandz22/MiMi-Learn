import { describe, expect, it } from 'vitest';

import { effectiveStyles, setDefaultStyle, toggleGame, toggleStyle, type GameAvailability } from './activity-draft';

const ORDER = ['N2', 'N1', 'M1', 'M6', 'L1'];
const ok = { available: true, reasons: [] };
const availability: GameAvailability = {
    N2: ok,
    N1: ok,
    M1: { available: false, reasons: [{ code: 'min_words', min: 3, count: 2 }] },
    M6: ok,
    L1: ok,
};
const STYLES = ['mimi', 'forest'];

describe('toggleGame', () => {
    it('bật thêm trò thì xếp theo thứ tự học, không theo thứ tự bấm', () => {
        expect(toggleGame(['L1'], 'N1', ORDER, availability)).toEqual(['N1', 'L1']);
        expect(toggleGame(['N1', 'L1'], 'N2', ORDER, availability)).toEqual(['N2', 'N1', 'L1']);
    });

    it('bấm lần nữa thì tắt (đổi bằng một chạm)', () => {
        expect(toggleGame(['N1', 'M6'], 'N1', ORDER, availability)).toEqual(['M6']);
        expect(toggleGame(['M6'], 'M6', ORDER, availability)).toEqual([]);
    });

    it('trò không hợp bài không bật được', () => {
        expect(toggleGame(['N1'], 'M1', ORDER, availability)).toEqual(['N1']);
    });

    it('trò đã chọn mà mất điều kiện thì rơi khỏi chuỗi khi đổi', () => {
        expect(toggleGame(['N1', 'M1'], 'M6', ORDER, availability)).toEqual(['N1', 'M6']);
    });
});

describe('style cho bé', () => {
    const base = { visual_style: 'mimi', allowed_styles: ['mimi'], kid_can_pick_style: true };

    it('bật thêm style và tắt lại', () => {
        const on = toggleStyle(base, 'forest', STYLES);
        expect(on.allowed_styles).toEqual(['mimi', 'forest']);
        expect(toggleStyle(on, 'forest', STYLES).allowed_styles).toEqual(['mimi']);
    });

    it('style mặc định không tắt được', () => {
        expect(toggleStyle(base, 'mimi', STYLES)).toBe(base);
    });

    it('đổi mặc định thì style mới tự được bật', () => {
        const next = setDefaultStyle(base, 'forest', STYLES);
        expect(next.visual_style).toBe('forest');
        expect(next.allowed_styles).toEqual(['mimi', 'forest']);
    });

    it('tắt "Cho bé tự chọn style" thì chỉ còn style mặc định', () => {
        const state = { visual_style: 'forest', allowed_styles: ['mimi', 'forest'], kid_can_pick_style: false };
        expect(effectiveStyles(state)).toEqual(['forest']);
        expect(effectiveStyles({ ...state, kid_can_pick_style: true })).toEqual(['mimi', 'forest']);
    });
});
