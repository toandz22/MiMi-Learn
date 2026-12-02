import { describe, expect, it } from 'vitest';

import { cleanName, formatCode, nameProblem, nextCodeNumber, parseRoster } from './roster';

describe('nameProblem', () => {
    it.each(['Bảo An', 'A01', 'Bé Na 2', 'Nguyễn Văn An', 'Su (lớp 1)', 'Bin 2019', 'Mít 12345'])('cho qua "%s"', (name) => {
        expect(nameProblem(name)).toBeNull();
    });

    it.each(['0912345678', '0912 345 678', '+84 912 345 678', '091.234.5678', 'Bin 0912345678'])('chặn "%s" vì giống số điện thoại', (name) => {
        expect(nameProblem(name)).toBe('phone');
    });

    it.each(['05/03/2019', '5-3-19', '2019-03-05', '05.03.2019', 'Bin 5/3/2019'])('chặn "%s" vì giống ngày sinh', (name) => {
        expect(nameProblem(name)).toBe('birthday');
    });

    it('chặn tên dài quá 30 ký tự, cho qua đúng 30', () => {
        expect(nameProblem('a'.repeat(31))).toBe('too_long');
        expect(nameProblem('a'.repeat(30))).toBeNull();
    });

    it('đếm ký tự có dấu theo chữ, không theo byte', () => {
        expect(nameProblem('ế'.repeat(30))).toBeNull();
    });
});

describe('parseRoster', () => {
    it('bỏ dòng trống, dọn khoảng trắng và sinh mã A01, A02…', () => {
        const roster = parseRoster('  Bảo   An \n\n  \nMinh Khoa\n');
        expect(roster.valid.map((r) => [r.display, r.code])).toEqual([
            ['Bảo An', 'A01'],
            ['Minh Khoa', 'A02'],
        ]);
    });

    it('số dòng lỗi tính cả dòng trống, giống server', () => {
        const roster = parseRoster('Bin\n\n0912345678');
        expect(roster.problems).toHaveLength(1);
        expect(roster.problems[0]).toMatchObject({ line: 3, problem: 'phone', code: null });
    });

    it('tên trùng (không phân biệt hoa thường) thì thêm mã', () => {
        const roster = parseRoster('Bin\nBin\nbin\nBơ');
        expect(roster.valid.map((r) => r.display)).toEqual(['Bin', 'Bin (A02)', 'bin (A03)', 'Bơ']);
        expect(roster.valid.map((r) => r.duplicate)).toEqual([false, true, true, false]);
    });

    it('tính tên và mã bé đã có trong lớp', () => {
        const roster = parseRoster('Bin\nCún', { names: ['Bin', 'Bơ'], codes: ['A01', 'A02'] });
        expect(roster.valid.map((r) => [r.display, r.code])).toEqual([
            ['Bin (A03)', 'A03'],
            ['Cún', 'A04'],
        ]);
        expect(roster.remaining).toBe(60 - 2 - 2);
    });

    it('báo vượt 60 bé bằng số âm', () => {
        const text = Array.from({ length: 61 }, (_, i) => `Bé ${i + 1}`).join('\n');
        expect(parseRoster(text).remaining).toBe(-1);
    });
});

describe('tiện ích', () => {
    it('formatCode và nextCodeNumber', () => {
        expect(formatCode(1)).toBe('A01');
        expect(formatCode(100)).toBe('A100');
        expect(nextCodeNumber([])).toBe(1);
        expect(nextCodeNumber(['A01', null, 'A07', 'xyz'])).toBe(8);
    });

    it('cleanName', () => {
        expect(cleanName('  Bảo \t An ')).toBe('Bảo An');
    });
});
