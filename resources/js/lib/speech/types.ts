/**
 * Kiểu dữ liệu giọng đọc (P1.06). Giá trị trùng với enum PHP `Accent`, `VoiceGender`, `SpeechRate`
 * và các cột `default_accent`, `voice_gender`, `speech_rate` của `activities`, `assignments`, `users`.
 */
export type Accent = 'en-GB' | 'en-US';
export type VoiceGender = 'female' | 'male';
export type SpeechRateLevel = 'slow' | 'medium' | 'normal';

export type VoiceSettings = {
    accent: Accent;
    gender: VoiceGender;
    rate: SpeechRateLevel;
};

export const ACCENTS: readonly Accent[] = ['en-GB', 'en-US'];
export const GENDERS: readonly VoiceGender[] = ['female', 'male'];
export const RATE_LEVELS: readonly SpeechRateLevel[] = ['slow', 'medium', 'normal'];

/** Mặc định: Anh–Anh (quyết định đã chốt), nữ, chậm (mặc định cho 2–4 tuổi, docs/games.md mục 7). */
export const DEFAULT_VOICE_SETTINGS: VoiceSettings = { accent: 'en-GB', gender: 'female', rate: 'slow' };

/**
 * Ánh xạ mức tốc độ → `SpeechSynthesisUtterance.rate`. [Suy ra] docs/games.md chỉ nêu canvas dùng 0,8 / 0,85
 * và ba mức Chậm/Vừa/Thường; số cụ thể do P1.06 chọn.
 */
export const RATE_VALUES: Record<SpeechRateLevel, number> = { slow: 0.7, medium: 0.85, normal: 1 };

/** Tốc độ của `speakSlow` (đọc lại thật chậm để bé nhắc theo). [Suy ra] */
export const SLOW_REPLAY_RATE = 0.55;

/** Giọng nữ của Mimi hơi cao hơn một chút (canvas dùng pitch 1,15). */
export const DEFAULT_PITCH = 1.1;

export function isAccent(value: unknown): value is Accent {
    return typeof value === 'string' && (ACCENTS as readonly string[]).includes(value);
}

export function isGender(value: unknown): value is VoiceGender {
    return typeof value === 'string' && (GENDERS as readonly string[]).includes(value);
}

export function isRateLevel(value: unknown): value is SpeechRateLevel {
    return typeof value === 'string' && (RATE_LEVELS as readonly string[]).includes(value);
}

/** Một phần cài đặt giọng ở một tầng (lần giao, bài hoặc tài khoản); trường thiếu/null/không hợp lệ thì bỏ qua. */
export type PartialVoiceSettings = {
    accent?: Accent | string | null;
    gender?: VoiceGender | string | null;
    rate?: SpeechRateLevel | string | null;
};

/**
 * Độ ưu tiên khi chọn giọng: lần giao > bài > tài khoản (docs/games.md mục 7), rồi tới mặc định.
 * Từng trường được xét riêng: lần giao chỉ đổi tốc độ thì giọng và kiểu giọng vẫn lấy từ bài.
 */
export function resolveVoiceSettings(layers: {
    assignment?: PartialVoiceSettings | null;
    activity?: PartialVoiceSettings | null;
    account?: PartialVoiceSettings | null;
}): VoiceSettings {
    const ordered = [layers.assignment, layers.activity, layers.account];

    const accent = ordered.map((layer) => layer?.accent).find(isAccent) ?? DEFAULT_VOICE_SETTINGS.accent;
    const gender = ordered.map((layer) => layer?.gender).find(isGender) ?? DEFAULT_VOICE_SETTINGS.gender;
    const rate = ordered.map((layer) => layer?.rate).find(isRateLevel) ?? DEFAULT_VOICE_SETTINGS.rate;

    return { accent, gender, rate };
}
