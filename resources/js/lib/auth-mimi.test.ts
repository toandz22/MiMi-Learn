import { describe, expect, it } from 'vitest';

import { lang } from '@/lang';
import { authMimi } from './auth-mimi';

const base = { greeting: 'Chào cô!', processing: false, hasErrors: false };

describe('authMimi', () => {
    it('chờ: idle, nói lời chào', () => {
        expect(authMimi(base)).toEqual({ mood: 'idle', bubble: 'Chào cô!', bubbleTone: 'default' });
    });

    it('có lỗi: buồn, bong bóng đỏ', () => {
        expect(authMimi({ ...base, hasErrors: true })).toMatchObject({ mood: 'sad', bubbleTone: 'wrong', bubble: lang.auth.mimi.oops });
    });

    it('đang gửi: cổ vũ', () => {
        expect(authMimi({ ...base, processing: true })).toMatchObject({ mood: 'cheer', bubble: lang.auth.mimi.working });
    });

    it('điền đủ: vui, bong bóng xanh ngọc', () => {
        expect(authMimi({ ...base, ready: true })).toMatchObject({ mood: 'happy', bubbleTone: 'correct', bubble: lang.auth.mimi.ready });
    });

    it('đã gửi xong thắng mọi trạng thái khác', () => {
        expect(authMimi({ ...base, done: true, hasErrors: true, processing: true })).toMatchObject({ mood: 'happy', bubble: lang.auth.mimi.sent });
    });

    it('đang gửi thắng lỗi cũ (cô đã sửa và gửi lại)', () => {
        expect(authMimi({ ...base, hasErrors: true, processing: true }).mood).toBe('cheer');
    });
});
