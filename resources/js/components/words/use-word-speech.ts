import { useCallback, useEffect, useRef, useState } from 'react';

import { useSpeech } from '@/hooks/use-speech';
import { type Accent, type SpeakResult } from '@/lib/speech';
import { getSpeechNotice } from '@/lib/speech/notice';

import { spokenText, type WordCardData } from './types';

/**
 * Nghe thử từ ở ngân hàng từ (speechSynthesis, en-GB hoặc en-US; "chậm" = đọc thật chậm).
 * Dùng engine dùng chung nên hai từ không đọc chồng lên nhau. Máy không có giọng thì `notice` có chữ báo nhẹ, không treo.
 * Giọng nữ và tốc độ thường: giọng theo tài khoản/bài chỉ áp dụng ở bài (D6) và lần giao (E1), không ở ngân hàng từ.
 */
export function useWordSpeech(accent: Accent) {
    const { status, engine } = useSpeech();
    const [lastResult, setLastResult] = useState<SpeakResult | null>(null);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            // Rời màn thì thôi đọc.
            engine.cancel();
        };
    }, [engine]);

    const listen = useCallback(
        async (word: Pick<WordCardData, 'headword' | 'spelling_us'>, options: { accent?: Accent; slow?: boolean } = {}) => {
            const voiceAccent = options.accent ?? accent;
            const text = spokenText(word, voiceAccent);
            const settings = { accent: voiceAccent, gender: 'female', rate: 'normal' } as const;

            setLastResult(null);
            const result = options.slow ? await engine.speakSlow(text, settings) : await engine.speak(text, settings);
            if (!mounted.current) return;
            // `cancelled` là do bấm từ khác, không phải lỗi.
            setLastResult(result === 'cancelled' || result === 'ended' ? null : result);
        },
        [accent, engine],
    );

    const notice = getSpeechNotice({
        state: { status },
        match: engine.select({ accent, gender: 'female', rate: 'normal' }).match,
        settings: { accent, gender: 'female' },
        lastResult,
    });

    return { listen, notice, status };
}
