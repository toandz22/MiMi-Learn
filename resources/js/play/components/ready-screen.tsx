import { useEffect, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { fmt, lang } from '@/lang';
import { prefetchGame } from '../games/registry';
import { preloadImages } from '../lib/preload';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload } from '../types';
import { Confetti } from './confetti';
import { MimiCoach } from './mimi-coach';
import { PlayFrame } from './play-frame';
import { PlayHeader } from './play-header';
import { usePlayRuntime } from './play-runtime';

/**
 * F3. Sẵn sàng chơi (bật tiếng). "Bắt đầu chơi" là lần chạm mở khóa âm thanh (trình duyệt chặn tự phát).
 * Trong lúc chờ, tải trước hình và code của trò; không chặn quá lâu: hết thời gian chờ thì vẫn cho bắt đầu.
 */
export function ReadyScreen({
    payload,
    settings,
    onSettingsChange,
    onStart,
}: {
    payload: PlayPayload;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    onStart: () => void;
}) {
    const text = lang.play.ready;
    const name = payload.student?.name ?? null;
    const playable = payload.questions.length > 0;
    const [loading, setLoading] = useState(playable);

    const runtime = usePlayRuntime(payload.voice, settings, onSettingsChange, {
        mood: 'idle',
        tone: 'default',
        text: name ? fmt(text.mimiGreeting, { name }) : text.mimiGreetingNoName,
    });

    useEffect(() => {
        if (!playable) return;
        let cancelled = false;
        new Set(payload.questions.map((q) => q.game)).forEach(prefetchGame);
        void preloadImages(payload.assets.images).then(() => !cancelled && setLoading(false));

        return () => {
            cancelled = true;
        };
    }, [payload, playable]);

    // Mở màn → đọc "Hello" sau ~0,5s và Mimi vui. Trình duyệt chưa cho phát thì im lặng, không báo lỗi.
    useEffect(() => {
        const timer = setTimeout(() => {
            runtime.say(name ? fmt(text.mimiGreeting, { name }) : text.mimiGreetingNoName, { mood: 'happy' });
            runtime.speak(text.speakHello, { quiet: true });
        }, 500);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function tapMimi() {
        runtime.unlock();
        runtime.say(text.mimiTap, { mood: 'happy' });
        runtime.speak(text.speakMimi);
        runtime.celebrate();
    }

    function start() {
        runtime.unlock(); // lần chạm này mở khóa audio cho cả ván chơi
        onStart();
    }

    return (
        <>
            <PlayFrame
                header={<PlayHeader studentName={name} stars={0} settings={runtime.settings} onSettingsChange={runtime.changeSettings} />}
                aside={<MimiCoach coach={runtime.coach} animated={runtime.settings.fx} onTap={tapMimi} />}
                notice={<SpeechNotice message={runtime.speechNotice} />}
            >
                <section className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-4 text-center lg:mt-10">
                    <h1 className="text-mimi-ink text-3xl leading-tight font-extrabold lg:text-4xl">
                        {name ? fmt(text.title, { name }) : text.titleNoName}
                    </h1>
                    {payload.title && <p className="text-mimi-text text-lg font-bold">{payload.title}</p>}
                    <p className="text-mimi-text-muted text-base font-semibold">
                        {fmt(text.summary, { count: String(payload.wordCount), minutes: String(payload.estimatedMinutes) })}
                    </p>
                    {payload.mode === 'preview' && (
                        <p className="bg-mimi-star text-mimi-ink rounded-full px-4 py-1 text-sm font-extrabold">{lang.play.previewBanner}</p>
                    )}
                    <p className="border-mimi-pink-border text-mimi-text rounded-mimi-field border-2 bg-white px-4 py-3 text-sm font-semibold">
                        {text.soundReminder}
                    </p>
                    {!playable && (
                        <p role="alert" className="text-mimi-wrong-ink text-base font-bold">
                            {text.empty}
                        </p>
                    )}
                    <Button
                        size="lg"
                        fullWidth
                        disabled={!playable || loading}
                        onClick={start}
                        className="max-w-[360px] lg:min-h-[68px] lg:text-[21px]"
                    >
                        {loading && playable ? text.loading : text.start}
                    </Button>
                </section>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={runtime.settings.fx} />
        </>
    );
}
