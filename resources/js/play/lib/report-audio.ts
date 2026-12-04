import { type SpeakResult, type SpeechStatus } from '@/lib/speech';

/**
 * Báo lỗi âm thanh về máy chủ của chính mình (P1.15, docs/events.md). KHÔNG dùng dịch vụ bên thứ ba.
 * Chỉ gửi loại lỗi: máy chủ tự rút gọn user agent, không có tên bé hay dữ liệu cá nhân nào đi qua đây.
 * Mỗi trang chỉ gửi tối đa một lần cho mỗi loại lỗi (máy lỗi không làm ngập bảng) và không bao giờ làm gián đoạn trò chơi.
 */
export type AudioErrorKind = 'unsupported' | 'no_voice' | 'blocked' | 'playback_error';

export type AudioErrorSender = (endpoint: string, body: { name: 'audio_error'; kind: AudioErrorKind }) => void;

/** Loại lỗi của trạng thái giọng đọc hiện tại, hoặc null nếu mọi thứ bình thường. Khớp thứ tự ưu tiên của getSpeechNotice. */
export function audioErrorKind(status: SpeechStatus, lastResult: SpeakResult | null): AudioErrorKind | null {
    if (status === 'unsupported') return 'unsupported';
    if (status === 'no-voice') return 'no_voice';
    if (lastResult === 'unsupported') return 'unsupported';
    if (lastResult === 'blocked') return 'blocked';
    if (lastResult === 'error' || lastResult === 'timeout') return 'playback_error';

    return null;
}

const fetchSender: AudioErrorSender = (endpoint, body) => {
    try {
        void fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(body),
            keepalive: true,
            credentials: 'same-origin',
        }).catch(() => undefined);
    } catch {
        // Không có mạng hoặc trình duyệt cũ: bỏ qua, đo lường không được làm hỏng việc chơi.
    }
};

export type AudioReporter = { report(kind: AudioErrorKind): void };

/** `endpoint` null (xem thử, màn demo) = không gửi gì. */
export function createAudioReporter(endpoint: string | null | undefined, send: AudioErrorSender = fetchSender): AudioReporter {
    const sent = new Set<AudioErrorKind>();

    return {
        report(kind) {
            if (!endpoint || sent.has(kind)) return;
            sent.add(kind);
            send(endpoint, { name: 'audio_error', kind });
        },
    };
}

let current: AudioReporter = createAudioReporter(null);

/** Gọi một lần lúc mở trang (main.tsx) với địa chỉ từ gói chơi. */
export function configureAudioReporter(endpoint: string | null | undefined): void {
    current = createAudioReporter(endpoint);
}

export function reportAudioError(kind: AudioErrorKind): void {
    current.report(kind);
}
