import { useCallback, useEffect, useRef, useState } from 'react';

import { type MimiBubbleTone, type MimiMood } from '@/components/mimi/mimi-mascot';
import { useSpeech } from '@/hooks/use-speech';
import { lang } from '@/lang';
import { type SpeakResult, type VoiceSettings } from '@/lib/speech';
import { getSpeechNotice } from '@/lib/speech/notice';
import { useIdle } from '../hooks/use-idle';
import { audioErrorKind, reportAudioError } from '../lib/report-audio';
import { type PlaySettings } from '../lib/settings';
import { createSounds, type SoundKind } from '../lib/sounds';
import { type Coach } from './mimi-coach';

/** Mimi ngủ sau 9 giây không ai chạm (docs/design-system.md mục 4). */
export const SLEEP_AFTER_MS = 9000;
/** Mimi buồn (sai) tự về bình thường sau ít giây. */
const SAD_RECOVER_MS = 1500;

/**
 * Phần dùng chung của mọi màn chơi: Mimi (biểu cảm, bong bóng, ngủ), giọng đọc, âm thanh, confetti, công tắc.
 * Gom một chỗ để F3, F4, F8 hành xử giống hệt nhau.
 */
export function usePlayRuntime(
    voice: VoiceSettings,
    settings: PlaySettings,
    onSettingsChange: (settings: PlaySettings) => void,
    initialCoach: Coach,
    sleepyText: string = lang.play.sleepy,
) {
    const [coach, setCoach] = useState<Coach>(initialCoach);
    const [burst, setBurst] = useState(0);
    const [lastSpeech, setLastSpeech] = useState<SpeakResult | null>(null);
    const speech = useSpeech();
    const soundsRef = useRef<ReturnType<typeof createSounds>>(null);
    const settingsRef = useRef(settings);
    const recoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    soundsRef.current ??= createSounds();
    settingsRef.current = settings;

    // Công tắc Hiệu ứng: <html data-fx="off"> tắt mọi animation (CSS ở mimi.css).
    useEffect(() => {
        document.documentElement.dataset.fx = settings.fx ? 'on' : 'off';

        return () => {
            delete document.documentElement.dataset.fx;
        };
    }, [settings.fx]);

    useEffect(() => () => clearTimeout(recoverTimer.current), []);

    const say = useCallback((text: string, options?: { tone?: MimiBubbleTone; mood?: MimiMood }) => {
        const next: Coach = { text, tone: options?.tone ?? 'default', mood: options?.mood ?? 'idle' };
        clearTimeout(recoverTimer.current);
        setCoach(next);
        if (next.mood === 'sad') recoverTimer.current = setTimeout(() => setCoach({ ...next, mood: 'idle' }), SAD_RECOVER_MS);
    }, []);

    const speak = useCallback(
        (text: string, options?: { slow?: boolean; quiet?: boolean }) => {
            const run = options?.slow ? speech.engine.speakSlow(text, voice) : speech.engine.speak(text, voice);
            void run.then((result) => {
                // `quiet`: lần tự đọc lúc vừa mở trang (trình duyệt chưa cho phát) không được báo lỗi dọa phụ huynh.
                if (options?.quiet && result === 'blocked') return;
                setLastSpeech(result === 'ended' || result === 'cancelled' ? null : result);
            });
        },
        [speech.engine, voice],
    );

    const sound = useCallback((kind: SoundKind) => {
        if (settingsRef.current.sound) soundsRef.current?.play(kind);
    }, []);

    const celebrate = useCallback(() => {
        if (settingsRef.current.fx) setBurst((n) => n + 1);
    }, []);

    const unlock = useCallback(() => {
        speech.engine.unlock();
        soundsRef.current?.unlock();
    }, [speech.engine]);

    const sleeping = useIdle(SLEEP_AFTER_MS);
    const shownCoach: Coach = sleeping ? { mood: 'sleep', tone: 'default', text: sleepyText } : coach;

    // P1.15: báo loại lỗi âm thanh về máy chủ (mỗi trang mỗi loại một lần, xem report-audio.ts).
    const errorKind = audioErrorKind(speech.status, lastSpeech);
    useEffect(() => {
        if (errorKind) reportAudioError(errorKind);
    }, [errorKind]);

    const pick = speech.engine.select(voice);
    const speechNotice = getSpeechNotice({ state: { status: speech.status }, match: pick.match, settings: voice, lastResult: lastSpeech });

    return {
        settings,
        changeSettings: onSettingsChange,
        coach: shownCoach,
        say,
        speak,
        sound,
        celebrate,
        unlock,
        burst,
        speechNotice,
        engine: speech.engine,
    };
}
