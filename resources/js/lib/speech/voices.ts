import { type Accent, type VoiceGender } from './types';

/** Chỉ cần các trường này của SpeechSynthesisVoice (dễ giả lập trong test). */
export type VoiceLike = Pick<SpeechSynthesisVoice, 'name' | 'lang'> & Partial<Pick<SpeechSynthesisVoice, 'default' | 'localService' | 'voiceURI'>>;

/**
 * Mức độ khớp của giọng được chọn so với yêu cầu:
 * - `exact`: đúng vùng và đúng kiểu giọng.
 * - `gender-unknown`: đúng vùng, giọng không cho biết nam/nữ (trình duyệt không công bố giới tính).
 * - `other-accent`: máy không có giọng đúng kiểu ở vùng này, dùng vùng kia (Anh–Anh ↔ Anh–Mỹ) để GIỮ đúng nam/nữ.
 * - `other-gender`: cả hai vùng đều không có đúng nam/nữ cần tìm, dùng giọng cùng vùng khác giới tính.
 * - `any-english`: dùng một giọng tiếng Anh bất kỳ (vd. en-AU).
 * - `none`: máy không có giọng tiếng Anh nào.
 */
export type VoiceMatch = 'exact' | 'gender-unknown' | 'other-gender' | 'other-accent' | 'any-english' | 'none';

export type VoicePick<T extends VoiceLike> = { voice: T | null; match: VoiceMatch };

/** Chuẩn hóa mã ngôn ngữ: Android trả `en_GB`, vài nơi viết hoa thường lẫn lộn. */
export function normalizeLang(lang: string): string {
    return lang.replace('_', '-').toLowerCase();
}

export function isEnglish(voice: VoiceLike): boolean {
    return normalizeLang(voice.lang).startsWith('en');
}

const FEMALE_NAMES =
    'hazel|susan|libby|sonia|maisie|zira|aria|jenny|emma|samantha|karen|serena|kate|moira|tessa|victoria|allison|ava|fiona|joanna|salli|amy|ivy|kimberly|kendra|nicky|siri|catherine|heather|michelle|ellen|stephanie|zoe|isla|ruth|natasha|clara';
const MALE_NAMES =
    'george|ryan|thomas|daniel|oliver|arthur|alex|fred|david|mark|guy|christopher|eric|brian|james|matthew|joey|justin|russell|gordon|rishi|aaron|liam|connor|evan|jorge|reed|nathan|lee|rocko';

const FEMALE_PATTERN = new RegExp(`\\bfemale\\b|\\bwoman\\b|\\b(${FEMALE_NAMES})\\b`, 'i');
const MALE_PATTERN = new RegExp(`\\bmale\\b|\\bman\\b|\\b(${MALE_NAMES})\\b`, 'i');

/**
 * Trình duyệt không công bố giới tính của giọng, nên đoán theo tên ("Google UK English Female", "Microsoft George",
 * "Samantha"...). Không đoán được thì trả `unknown`.
 */
export function guessGender(voice: VoiceLike): VoiceGender | 'unknown' {
    const name = voice.name;

    // "female" chứa chữ "male": kiểm nữ trước, và dùng ranh giới từ cho nam.
    if (FEMALE_PATTERN.test(name)) return 'female';
    if (MALE_PATTERN.test(name)) return 'male';
    // Giọng Google mặc định không ghi giới tính nhưng là giọng nữ.
    if (/^google (uk|us) english$/i.test(name)) return 'female';

    return 'unknown';
}

/** Giọng nào đứng trước: giọng mặc định của máy, rồi giọng chạy trên máy (không cần mạng), rồi theo tên cho ổn định. */
function byPreference<T extends VoiceLike>(a: T, b: T): number {
    const score = (voice: T) => (voice.default ? 2 : 0) + (voice.localService ? 1 : 0);

    return score(b) - score(a) || a.name.localeCompare(b.name);
}

function first<T extends VoiceLike>(voices: T[]): T | null {
    return [...voices].sort(byPreference)[0] ?? null;
}

function otherAccent(accent: Accent): Accent {
    return accent === 'en-GB' ? 'en-US' : 'en-GB';
}

/**
 * Chọn giọng gần nhất với yêu cầu. Không bao giờ ném lỗi; không có giọng tiếng Anh nào thì `voice` là null
 * (nơi gọi vẫn có thể gọi `speak` với `lang`, hoặc hiện thông báo).
 */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], wanted: { accent: Accent; gender: VoiceGender }): VoicePick<T> {
    const english = voices.filter(isEnglish);
    if (english.length === 0) return { voice: null, match: 'none' };

    const inAccent = (accent: Accent) => english.filter((voice) => normalizeLang(voice.lang) === accent.toLowerCase());

    const sameAccent = inAccent(wanted.accent);
    const exact = first(sameAccent.filter((voice) => guessGender(voice) === wanted.gender));
    if (exact) return { voice: exact, match: 'exact' };

    const unknown = first(sameAccent.filter((voice) => guessGender(voice) === 'unknown'));
    if (unknown) return { voice: unknown, match: 'gender-unknown' };

    // Cô chọn "Nam" mà ra giọng nữ là lỗi dễ thấy hơn là lệch vùng: ưu tiên giữ ĐÚNG KIỂU GIỌNG, đổi sang vùng kia
    // (vd. máy chỉ có "Google US English" nữ thì Anh–Mỹ + Nam dùng giọng nam Anh–Anh).
    const otherVoices = inAccent(otherAccent(wanted.accent));
    const otherExact = first(otherVoices.filter((voice) => guessGender(voice) === wanted.gender));
    if (otherExact) return { voice: otherExact, match: 'other-accent' };

    const opposite = first(sameAccent);
    if (opposite) return { voice: opposite, match: 'other-gender' };

    const otherPick = first(otherVoices.filter((voice) => guessGender(voice) === 'unknown')) ?? first(otherVoices);
    if (otherPick) return { voice: otherPick, match: 'other-accent' };

    return { voice: first(english), match: 'any-english' };
}

/** Người dùng có cần được báo nhẹ không (giọng thay thế khác với điều cô chọn)? `gender-unknown` thì không báo. */
export function needsFallbackNotice(match: VoiceMatch): boolean {
    return match === 'other-gender' || match === 'other-accent' || match === 'any-english';
}
