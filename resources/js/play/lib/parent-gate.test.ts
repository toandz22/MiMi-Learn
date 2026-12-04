import { describe, expect, it } from 'vitest';

import { formatDuration, makeGate } from './parent-gate';

function seeded(seed: number) {
    let s = seed;

    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296;

        return s / 4294967296;
    };
}

describe('makeGate (F9)', () => {
    it('luôn có đúng 3 đáp án khác nhau, đều dương, trong đó có đáp án đúng của phép cộng', () => {
        for (let seed = 1; seed <= 300; seed++) {
            const gate = makeGate(seeded(seed));
            expect(gate.options).toHaveLength(3);
            expect(new Set(gate.options).size).toBe(3);
            expect(gate.options.every((n) => n > 0)).toBe(true);
            expect(gate.options).toContain(gate.answer);
            expect(gate.a + gate.b).toBe(gate.answer);
            expect(gate.a).toBeGreaterThanOrEqual(3);
            expect(gate.b).toBeLessThanOrEqual(9);
        }
    });

    it('đáp án sai gần đáp án đúng (±4) và các đáp án xếp tăng dần', () => {
        for (let seed = 1; seed <= 100; seed++) {
            const { answer, options } = makeGate(seeded(seed));
            expect(options.every((n) => Math.abs(n - answer) <= 4)).toBe(true);
            expect(options).toEqual([...options].sort((x, y) => x - y));
        }
    });

    it('ngẫu nhiên: nhiều lần gọi cho nhiều phép tính khác nhau', () => {
        const questions = new Set(Array.from({ length: 60 }, (_, i) => makeGate(seeded(i + 1)).answer));
        expect(questions.size).toBeGreaterThan(5);
    });
});

describe('formatDuration', () => {
    it('định dạng phút:giây', () => {
        expect(formatDuration(220)).toBe('3:40');
        expect(formatDuration(59)).toBe('0:59');
        expect(formatDuration(60)).toBe('1:00');
        expect(formatDuration(0)).toBe('0:00');
        expect(formatDuration(-5)).toBe('0:00');
        expect(formatDuration(3725)).toBe('62:05');
    });
});
