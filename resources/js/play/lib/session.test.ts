import { describe, expect, it } from 'vitest';

import { type QuestionResult } from '../types';
import { emptySession, isFinished, progressSegments, recordResult, starsForChoices } from './session';

const result = (n: number, choices: number[]): QuestionResult => ({ questionId: `N1:${n}`, game: 'N1', wordId: n, choices });

describe('sao (F4: 3 / 2 / 1)', () => {
    it.each([
        [1, 3], // đúng ngay lần 1
        [2, 2], // sai 1 lần
        [3, 1], // sai 2 lần
        [9, 1], // sai nhiều lần vẫn được 1 sao, không về 0
    ])('%i lần chạm → %i sao', (choices, stars) => {
        expect(starsForChoices(choices)).toBe(stars);
    });
});

describe('tiến độ lượt chơi', () => {
    it('cộng sao theo từng câu và đếm số câu đã xong', () => {
        let state = emptySession;
        state = recordResult(state, result(1, [1]));
        state = recordResult(state, result(2, [9, 2]));
        state = recordResult(state, result(3, [8, 9, 3]));

        expect(state.stars).toBe(3 + 2 + 1);
        expect(state.results).toHaveLength(3);
    });

    it('ghi lại cùng một câu (bấm trùng) không cộng sao hai lần', () => {
        const once = recordResult(emptySession, result(1, [1]));
        const twice = recordResult(once, result(1, [1]));

        expect(twice).toBe(once);
        expect(twice.stars).toBe(3);
    });

    it('thanh tiến độ: mỗi câu một đoạn, đoạn xong tô trước', () => {
        expect(progressSegments(4, 2)).toEqual([true, true, false, false]);
        expect(progressSegments(3, 0)).toEqual([false, false, false]);
        expect(progressSegments(3, 3)).toEqual([true, true, true]);
    });

    it('xong khi đủ mọi câu; bài rỗng không bao giờ "xong"', () => {
        let state = emptySession;
        expect(isFinished(state, 2)).toBe(false);
        state = recordResult(recordResult(state, result(1, [1])), result(2, [2]));
        expect(isFinished(state, 2)).toBe(true);
        expect(isFinished(emptySession, 0)).toBe(false);
    });
});
