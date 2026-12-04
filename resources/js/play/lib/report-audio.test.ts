import { describe, expect, it, vi } from 'vitest';

import { audioErrorKind, createAudioReporter } from './report-audio';

describe('audioErrorKind', () => {
    it('không có lỗi khi giọng đọc sẵn sàng và lần phát gần nhất ổn', () => {
        expect(audioErrorKind('ready', null)).toBeNull();
        expect(audioErrorKind('loading', null)).toBeNull();
    });

    it('trạng thái của máy: không hỗ trợ, không có giọng', () => {
        expect(audioErrorKind('unsupported', null)).toBe('unsupported');
        expect(audioErrorKind('no-voice', null)).toBe('no_voice');
    });

    it('kết quả lần phát: bị chặn, lỗi, quá giờ', () => {
        expect(audioErrorKind('ready', 'blocked')).toBe('blocked');
        expect(audioErrorKind('ready', 'error')).toBe('playback_error');
        expect(audioErrorKind('ready', 'timeout')).toBe('playback_error');
        expect(audioErrorKind('ready', 'unsupported')).toBe('unsupported');
    });

    it('trạng thái máy được ưu tiên hơn kết quả lần phát (giống câu báo cho bé)', () => {
        expect(audioErrorKind('no-voice', 'blocked')).toBe('no_voice');
    });
});

describe('createAudioReporter', () => {
    it('gửi đúng địa chỉ và nội dung, chỉ có loại lỗi (không có dữ liệu cá nhân)', () => {
        const send = vi.fn();
        createAudioReporter('/play/abc/events', send).report('blocked');

        expect(send).toHaveBeenCalledExactlyOnceWith('/play/abc/events', { name: 'audio_error', kind: 'blocked' });
    });

    it('mỗi loại lỗi chỉ gửi một lần mỗi trang; loại khác vẫn gửi', () => {
        const send = vi.fn();
        const reporter = createAudioReporter('/play/abc/events', send);

        reporter.report('blocked');
        reporter.report('blocked');
        reporter.report('no_voice');

        expect(send).toHaveBeenCalledTimes(2);
    });

    it('không có địa chỉ (xem thử, màn demo, gói cũ) thì không gửi gì', () => {
        const send = vi.fn();
        createAudioReporter(null, send).report('blocked');
        createAudioReporter(undefined, send).report('blocked');

        expect(send).not.toHaveBeenCalled();
    });
});
