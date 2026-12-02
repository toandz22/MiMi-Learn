import { describe, expect, it } from 'vitest';

import { fmt, lang } from '.';

describe('fmt', () => {
    it('thay {email} bằng giá trị', () => {
        expect(fmt('Gửi tới {email}.', { email: 'co.lan@example.com' })).toBe('Gửi tới co.lan@example.com.');
    });

    it('giữ nguyên chỗ không có giá trị', () => {
        expect(fmt('Chào {name}', {})).toBe('Chào {name}');
    });

    it('câu "đã gửi" của A4 có chỗ điền email', () => {
        expect(fmt(lang.auth.forgot.sentText, { email: 'a@b.vn' })).toContain('a@b.vn');
    });
});
