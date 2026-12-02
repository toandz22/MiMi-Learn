import { describe, expect, it } from 'vitest';

import { DEFAULT_VOICE_SETTINGS, resolveVoiceSettings } from './types';
import { guessGender, needsFallbackNotice, normalizeLang, pickVoice, type VoiceLike } from './voices';

const voice = (name: string, lang: string, extra: Partial<VoiceLike> = {}): VoiceLike => ({ name, lang, ...extra });

const gbFemale = voice('Google UK English Female', 'en-GB');
const gbMale = voice('Google UK English Male', 'en-GB');
const usFemale = voice('Microsoft Zira', 'en-US');
const usMale = voice('Microsoft David', 'en-US');
const vietnamese = voice('Google Tiếng Việt', 'vi-VN');

describe('guessGender', () => {
    it('đoán theo tên giọng, "Female" không bị nhầm thành nam', () => {
        expect(guessGender(gbFemale)).toBe('female');
        expect(guessGender(gbMale)).toBe('male');
        expect(guessGender(voice('Samantha', 'en-US'))).toBe('female');
        expect(guessGender(voice('Daniel', 'en-GB'))).toBe('male');
    });

    it('Google US English (không ghi giới tính) là giọng nữ; tên lạ là unknown', () => {
        expect(guessGender(voice('Google US English', 'en-US'))).toBe('female');
        expect(guessGender(voice('Voice 7', 'en-US'))).toBe('unknown');
    });
});

describe('normalizeLang', () => {
    it('chấp nhận en_GB của Android', () => {
        expect(normalizeLang('en_GB')).toBe('en-gb');
    });
});

describe('pickVoice', () => {
    const all = [vietnamese, usFemale, gbMale, usMale, gbFemale];

    it('chọn đúng vùng và đúng giới tính', () => {
        expect(pickVoice(all, { accent: 'en-GB', gender: 'female' })).toEqual({ voice: gbFemale, match: 'exact' });
        expect(pickVoice(all, { accent: 'en-GB', gender: 'male' })).toEqual({ voice: gbMale, match: 'exact' });
        expect(pickVoice(all, { accent: 'en-US', gender: 'female' })).toEqual({ voice: usFemale, match: 'exact' });
        expect(pickVoice(all, { accent: 'en-US', gender: 'male' })).toEqual({ voice: usMale, match: 'exact' });
    });

    it('không bao giờ chọn giọng tiếng Việt', () => {
        const pick = pickVoice([vietnamese], { accent: 'en-GB', gender: 'female' });
        expect(pick).toEqual({ voice: null, match: 'none' });
    });

    it('máy không có giọng nam ở bất kỳ vùng nào: dùng giọng nữ cùng vùng và báo other-gender', () => {
        const pick = pickVoice([gbFemale, usFemale], { accent: 'en-GB', gender: 'male' });
        expect(pick).toEqual({ voice: gbFemale, match: 'other-gender' });
        expect(needsFallbackNotice(pick.match)).toBe(true);
    });

    it('Anh–Mỹ + Nam mà máy chỉ có Google US English (nữ): dùng giọng nam Anh–Anh, không ra giọng nữ', () => {
        const googleUs = voice('Google US English', 'en-US');
        const pick = pickVoice([googleUs, gbFemale, gbMale], { accent: 'en-US', gender: 'male' });
        expect(pick).toEqual({ voice: gbMale, match: 'other-accent' });
        expect(needsFallbackNotice(pick.match)).toBe(true);
    });

    it('giọng không rõ giới tính vẫn được dùng, nhưng không báo (không biết có sai không)', () => {
        const unknown = voice('Voice 7', 'en-GB');
        const pick = pickVoice([unknown, gbFemale], { accent: 'en-GB', gender: 'male' });
        expect(pick).toEqual({ voice: unknown, match: 'gender-unknown' });
        expect(needsFallbackNotice(pick.match)).toBe(false);
    });

    it('máy không có Anh–Anh: dùng Anh–Mỹ cùng giới tính trước', () => {
        const pick = pickVoice([usFemale, usMale], { accent: 'en-GB', gender: 'male' });
        expect(pick).toEqual({ voice: usMale, match: 'other-accent' });
        expect(needsFallbackNotice(pick.match)).toBe(true);
    });

    it('chỉ có tiếng Anh vùng khác (en-AU): dùng tạm', () => {
        const au = voice('Karen', 'en-AU');
        expect(pickVoice([au, vietnamese], { accent: 'en-US', gender: 'female' })).toEqual({ voice: au, match: 'any-english' });
    });

    it('ưu tiên giọng mặc định rồi giọng chạy trên máy khi có nhiều giọng cùng loại', () => {
        const online = voice('Aria', 'en-US', { localService: false });
        const local = voice('Jenny', 'en-US', { localService: true });
        const preferred = voice('Zoe', 'en-US', { default: true });

        expect(pickVoice([online, local], { accent: 'en-US', gender: 'female' }).voice).toBe(local);
        expect(pickVoice([online, local, preferred], { accent: 'en-US', gender: 'female' }).voice).toBe(preferred);
    });

    it('danh sách rỗng không ném lỗi', () => {
        expect(pickVoice([], DEFAULT_VOICE_SETTINGS)).toEqual({ voice: null, match: 'none' });
    });
});

describe('resolveVoiceSettings', () => {
    it('lần giao > bài > tài khoản, từng trường xét riêng', () => {
        const resolved = resolveVoiceSettings({
            assignment: { rate: 'normal' },
            activity: { accent: 'en-US', rate: 'slow' },
            account: { accent: 'en-GB', gender: 'male', rate: 'medium' },
        });

        expect(resolved).toEqual({ accent: 'en-US', gender: 'male', rate: 'normal' });
    });

    it('bỏ qua giá trị rỗng hoặc không hợp lệ; không có gì thì dùng mặc định', () => {
        expect(resolveVoiceSettings({ assignment: { accent: null, gender: 'robot', rate: '' } })).toEqual(DEFAULT_VOICE_SETTINGS);
        expect(resolveVoiceSettings({})).toEqual({ accent: 'en-GB', gender: 'female', rate: 'slow' });
    });
});
