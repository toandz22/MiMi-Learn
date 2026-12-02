import { DEFAULT_PITCH, DEFAULT_VOICE_SETTINGS, RATE_VALUES, SLOW_REPLAY_RATE, type VoiceSettings } from './types';
import { pickVoice, type VoicePick } from './voices';

/**
 * - `loading`: đang chờ trình duyệt nạp danh sách giọng (một số trình duyệt nạp chậm).
 * - `ready`: có ít nhất một giọng tiếng Anh.
 * - `no-voice`: trình duyệt có speechSynthesis nhưng không có giọng tiếng Anh nào.
 * - `unsupported`: trình duyệt không có speechSynthesis (hoặc đang chạy phía máy chủ).
 */
export type SpeechStatus = 'loading' | 'ready' | 'no-voice' | 'unsupported';

export type SpeechState = {
    status: SpeechStatus;
    voices: readonly SpeechSynthesisVoice[];
};

/**
 * Kết quả của `speak`; promise KHÔNG BAO GIỜ reject và không bao giờ treo:
 * - `ended`: đọc xong. `cancelled`: bị câu mới hoặc `cancel()` ngắt.
 * - `blocked`: trình duyệt chặn vì chưa có thao tác chạm (cần `unlock()` ở nút bấm).
 * - `error`: lỗi khác của trình duyệt. `timeout`: quá thời gian chờ mà không có tín hiệu kết thúc.
 * - `unsupported`: không có speechSynthesis. `empty`: chuỗi rỗng, không đọc gì.
 */
export type SpeakResult = 'ended' | 'cancelled' | 'blocked' | 'error' | 'timeout' | 'unsupported' | 'empty';

export type SpeakOptions = Partial<VoiceSettings> & {
    pitch?: number;
    volume?: number;
};

export type SpeechEngineDeps = {
    synth: SpeechSynthesis | null;
    createUtterance?: (text: string) => SpeechSynthesisUtterance;
    /** Chờ tối đa bao lâu (ms) cho danh sách giọng trước khi kết luận máy không có giọng. */
    voiceLoadTimeoutMs?: number;
};

const POLL_INTERVAL_MS = 250;

export type SpeechEngine = {
    getState(): SpeechState;
    subscribe(listener: () => void): () => void;
    /** Giọng sẽ được dùng cho yêu cầu này, kèm mức độ khớp (để hiện thông báo khi phải dùng giọng khác). */
    select(settings?: Partial<VoiceSettings>): VoicePick<SpeechSynthesisVoice>;
    /** Gọi trong sự kiện chạm đầu tiên (nút "Bắt đầu chơi") để trình duyệt cho phép phát tiếng về sau. */
    unlock(): void;
    speak(text: string, options?: SpeakOptions): Promise<SpeakResult>;
    /** Đọc thật chậm (để bé nhắc theo), bất kể mức tốc độ đang chọn. */
    speakSlow(text: string, options?: SpeakOptions): Promise<SpeakResult>;
    /** Dừng câu đang đọc (nếu có). */
    cancel(): void;
    dispose(): void;
};

export function createSpeechEngine(deps: SpeechEngineDeps): SpeechEngine {
    const { synth } = deps;
    const createUtterance = deps.createUtterance ?? ((text: string) => new SpeechSynthesisUtterance(text));
    const voiceLoadTimeoutMs = deps.voiceLoadTimeoutMs ?? 3000;

    const listeners = new Set<() => void>();
    let state: SpeechState = { status: synth ? 'loading' : 'unsupported', voices: [] };
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let giveUpTimer: ReturnType<typeof setTimeout> | null = null;
    /** Câu đang đọc: dùng để báo `cancelled` cho câu cũ khi có câu mới. */
    let settleCurrent: ((result: SpeakResult) => void) | null = null;

    function setState(next: SpeechState) {
        if (next.status === state.status && next.voices.length === state.voices.length && next.voices.every((v, i) => v === state.voices[i])) {
            return;
        }
        state = next;
        listeners.forEach((listener) => listener());
    }

    function stopWaiting() {
        if (pollTimer) clearInterval(pollTimer);
        if (giveUpTimer) clearTimeout(giveUpTimer);
        pollTimer = null;
        giveUpTimer = null;
    }

    function readVoices(): readonly SpeechSynthesisVoice[] {
        try {
            return synth?.getVoices() ?? [];
        } catch {
            return [];
        }
    }

    function refresh() {
        const voices = readVoices();
        const hasEnglish = voices.some((voice) => voice.lang.replace('_', '-').toLowerCase().startsWith('en'));

        if (hasEnglish) {
            stopWaiting();
            setState({ status: 'ready', voices });
        } else if (state.status !== 'loading') {
            // Đã kết luận "không có giọng" mà sau đó giọng mới xuất hiện (cắm tai nghe, cài thêm giọng): chỉ cập nhật danh sách.
            setState({ status: state.status, voices });
        } else {
            setState({ status: 'loading', voices });
        }
    }

    function giveUp() {
        stopWaiting();
        if (state.status === 'loading') setState({ status: 'no-voice', voices: readVoices() });
    }

    function onVoicesChanged() {
        refresh();
    }

    if (synth) {
        try {
            synth.addEventListener('voiceschanged', onVoicesChanged);
        } catch {
            // Trình duyệt cũ chỉ có `onvoiceschanged`.
            synth.onvoiceschanged = onVoicesChanged;
        }
        refresh();
        if (state.status === 'loading') {
            // Safari và vài bản Chrome nạp giọng chậm hoặc không bắn `voiceschanged`: hỏi lại định kỳ rồi bỏ cuộc.
            pollTimer = setInterval(refresh, POLL_INTERVAL_MS);
            giveUpTimer = setTimeout(giveUp, voiceLoadTimeoutMs);
        }
    }

    function select(settings: Partial<VoiceSettings> = {}): VoicePick<SpeechSynthesisVoice> {
        const wanted = { ...DEFAULT_VOICE_SETTINGS, ...settings };

        return pickVoice(state.voices, wanted);
    }

    function cancel() {
        const pending = settleCurrent;
        settleCurrent = null;
        try {
            synth?.cancel();
        } catch {
            // Bỏ qua: hủy thất bại không được làm hỏng màn chơi.
        }
        pending?.('cancelled');
    }

    function run(text: string, options: SpeakOptions, rateOverride?: number): Promise<SpeakResult> {
        if (!synth) return Promise.resolve('unsupported');
        const trimmed = text.trim();
        if (trimmed === '') return Promise.resolve('empty');

        // Câu mới thay câu cũ: không để các câu xếp hàng chồng lên nhau.
        cancel();

        const settings = { ...DEFAULT_VOICE_SETTINGS, ...options };

        return new Promise<SpeakResult>((resolve) => {
            let settled = false;
            let timeoutId: ReturnType<typeof setTimeout> | null = null;

            const settle = (result: SpeakResult) => {
                if (settled) return;
                settled = true;
                if (timeoutId) clearTimeout(timeoutId);
                if (settleCurrent === settle) settleCurrent = null;
                resolve(result);
            };

            try {
                const utterance = createUtterance(trimmed);
                const { voice } = pickVoice(state.voices, settings);

                // Luôn đặt `lang`: khi không có danh sách giọng, trình duyệt vẫn có thể tự chọn giọng theo ngôn ngữ.
                utterance.lang = voice?.lang ?? settings.accent;
                if (voice) utterance.voice = voice;
                utterance.rate = rateOverride ?? RATE_VALUES[settings.rate];
                utterance.pitch = options.pitch ?? DEFAULT_PITCH;
                utterance.volume = options.volume ?? 1;

                utterance.onend = () => settle('ended');
                utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
                    if (event.error === 'canceled' || event.error === 'interrupted') settle('cancelled');
                    else if (event.error === 'not-allowed') settle('blocked');
                    else settle('error');
                };

                settleCurrent = settle;
                // Chrome đôi khi để engine ở trạng thái tạm dừng sau một lần lỗi.
                synth.resume();
                synth.speak(utterance);

                // Có trình duyệt không bao giờ bắn `end` (không có giọng, tab nền): đừng để lời hứa treo.
                const budget = Math.max(5000, trimmed.length * 400 + 3000);
                timeoutId = setTimeout(() => {
                    try {
                        synth.cancel();
                    } catch {
                        // Bỏ qua.
                    }
                    settle('timeout');
                }, budget);
            } catch {
                settle('error');
            }
        });
    }

    return {
        getState: () => state,
        subscribe(listener) {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },
        select,
        unlock() {
            if (!synth) return;
            try {
                synth.resume();
                // Một câu rỗng, âm lượng 0: đủ để Safari/iOS coi là đã có thao tác chạm mà bé không nghe thấy gì.
                const utterance = createUtterance('');
                utterance.volume = 0;
                synth.speak(utterance);
            } catch {
                // Không mở khóa được cũng không sao: `speak` sẽ báo `blocked` và giao diện nhắc chạm lại.
            }
        },
        speak: (text, options = {}) => run(text, options),
        speakSlow: (text, options = {}) => run(text, options, SLOW_REPLAY_RATE),
        cancel,
        dispose() {
            stopWaiting();
            listeners.clear();
            try {
                synth?.removeEventListener('voiceschanged', onVoicesChanged);
            } catch {
                // Bỏ qua.
            }
        },
    };
}
