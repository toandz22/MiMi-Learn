import { fmt, lang } from '@/lang';

import { type SpeakResult, type SpeechState } from './engine';
import { type VoiceSettings } from './types';
import { type VoiceMatch } from './voices';

/**
 * Câu báo nhẹ (tiếng Việt) khi giọng đọc không như mong muốn, hoặc null nếu mọi thứ bình thường.
 * Không bao giờ chặn việc chơi: bé vẫn xem hình và chạm được.
 */
export function getSpeechNotice(input: {
    state: Pick<SpeechState, 'status'>;
    match: VoiceMatch;
    settings: Pick<VoiceSettings, 'accent' | 'gender'>;
    lastResult?: SpeakResult | null;
}): string | null {
    const { state, match, settings, lastResult } = input;
    const text = lang.speech.notices;

    if (state.status === 'unsupported') return text.unsupported;
    if (state.status === 'no-voice') return text.noVoice;
    if (lastResult === 'blocked') return text.blocked;
    if (lastResult === 'error' || lastResult === 'timeout') return text.failed;
    if (match === 'other-gender') return fmt(text.otherGender, { gender: lang.speech.genders[settings.gender].toLowerCase() });
    if (match === 'other-accent' || match === 'any-english')
        return fmt(text.otherAccent, {
            gender: lang.speech.genders[settings.gender].toLowerCase(),
            accent: lang.speech.accents[settings.accent],
        });

    return null;
}
