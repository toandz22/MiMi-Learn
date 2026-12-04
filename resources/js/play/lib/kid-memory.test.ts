import { beforeEach, describe, expect, it } from 'vitest';

import { agreePrivacy, hasAgreedPrivacy, loadRememberedKid, rememberKid } from './kid-memory';

beforeEach(() => window.localStorage.clear());

describe('nhớ bé theo link', () => {
    it('nhớ id bé cho từng link riêng, không lưu tên và không lưu token nguyên văn', () => {
        rememberKid('/play/tokenAAAAAAAAAAAAAAAAAAAA/student', 7);
        rememberKid('/play/tokenBBBBBBBBBBBBBBBBBBBB/student', 9);

        expect(loadRememberedKid('/play/tokenAAAAAAAAAAAAAAAAAAAA/student')).toBe(7);
        expect(loadRememberedKid('/play/tokenBBBBBBBBBBBBBBBBBBBB/student')).toBe(9);
        expect(loadRememberedKid('/play/tokenCCCCCCCCCCCCCCCCCCCC/student')).toBeNull();

        const stored = JSON.stringify({ ...window.localStorage });
        expect(stored).not.toContain('tokenAAAA');
    });

    it('giá trị hỏng thì coi như chưa nhớ', () => {
        window.localStorage.setItem('mimi.play.kid.x', 'abc');
        expect(loadRememberedKid('x')).toBeNull();
    });

    it('localStorage không dùng được thì không ném lỗi', () => {
        const broken = {
            getItem: () => {
                throw new Error('blocked');
            },
            setItem: () => {
                throw new Error('blocked');
            },
        };
        expect(() => rememberKid('x', 1, broken)).not.toThrow();
        expect(loadRememberedKid('x', broken)).toBeNull();
        expect(hasAgreedPrivacy(broken)).toBe(false);
        expect(() => agreePrivacy(broken)).not.toThrow();
    });
});

describe('thông báo quyền riêng tư', () => {
    it('đồng ý một lần thì lần sau không hỏi lại', () => {
        expect(hasAgreedPrivacy()).toBe(false);
        agreePrivacy();
        expect(hasAgreedPrivacy()).toBe(true);
    });
});
