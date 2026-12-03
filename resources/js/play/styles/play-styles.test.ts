import { describe, expect, it } from 'vitest';

import { DEFAULT_PLAY_STYLE, PLAY_STYLES, playStyleVars, resolvePlayStyle } from './play-styles';

const decode = (url: string) => decodeURIComponent(url.replace(/^url\("data:image\/svg\+xml,/, '').replace(/"\)$/, ''));

describe('token style màn chơi (P1.10)', () => {
    it('Mimi là diện mạo gốc: không có token nào để áp', () => {
        expect(resolvePlayStyle('mimi').vars).toEqual({});
        expect(resolvePlayStyle('mimi').scenery).toBeNull();
        expect(playStyleVars('mimi')).toEqual({});
    });

    it('Rừng xanh: ô hình lá, nền gradient xanh, nút xanh lá, nút loa vàng, có cảnh nền', () => {
        const forest = resolvePlayStyle('forest');

        expect(forest.shape).toBe('leaf');
        expect(forest.scenery).toBe('forest');
        expect(forest.vars['--play-tile-radius']).toBe('4px 28px 4px 28px');
        expect(forest.vars['--play-bg']).toContain('#CDEFD2');
        expect(forest.vars['--play-btn']).toBe('#7BC96F');
        expect(forest.vars['--play-hear']).toBe('#FFD95E');
    });

    it('hình lá đổi viền theo trạng thái nhưng đúng/sai KHÔNG đổi theo style: đúng xanh ngọc, sai đỏ', () => {
        const vars = resolvePlayStyle('forest').vars;

        expect(decode(vars['--play-leaf-default'])).toContain("stroke='#BFE3B4'");
        expect(decode(vars['--play-leaf-correct'])).toContain("stroke='#64BBB8'");
        expect(decode(vars['--play-leaf-wrong'])).toContain("stroke='#B3382C'");
        // Cuống nâu giữ nguyên ở cả ba trạng thái (là một phần của chiếc lá).
        expect(decode(vars['--play-leaf-correct'])).toContain('#8A5A3B');
    });

    it('mã lạ (style Phase 2 chưa làm, dữ liệu cũ) rơi về Mimi, không làm hỏng màn chơi', () => {
        expect(resolvePlayStyle('ocean').code).toBe(DEFAULT_PLAY_STYLE);
        expect(resolvePlayStyle(null).code).toBe(DEFAULT_PLAY_STYLE);
        expect(resolvePlayStyle(undefined).code).toBe(DEFAULT_PLAY_STYLE);
    });

    it('mỗi style có đủ bộ token tối thiểu để thêm style mới chỉ là thêm một mục', () => {
        for (const style of Object.values(PLAY_STYLES)) {
            expect(style.code).toBeTruthy();
            if (style.code === DEFAULT_PLAY_STYLE) continue;
            for (const key of [
                '--play-bg',
                '--play-tile-radius',
                '--play-tile-border',
                '--play-tile-shadow',
                '--play-btn',
                '--play-btn-ink',
                '--play-btn-shadow',
                '--play-hear',
            ]) {
                expect(style.vars[key], `${style.code} thiếu ${key}`).toBeTruthy();
            }
        }
    });
});
