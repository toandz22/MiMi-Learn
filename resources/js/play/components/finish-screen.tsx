import { Star } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { fmt, lang } from '@/lang';
import { useSyncStatus } from '../hooks/use-sync-status';
import { type AnswerSync } from '../lib/answer-sync';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload } from '../types';
import { Confetti } from './confetti';
import { MimiCoach } from './mimi-coach';
import { PlayFrame } from './play-frame';
import { PlayHeader } from './play-header';
import { usePlayRuntime } from './play-runtime';

/**
 * F8. Hoàn thành bài: Mimi nhảy, "Hoàn thành!", số từ đã học, tổng sao, Chơi lại (→F3). Vào màn: confetti và đọc "Well done";
 * chạm Mimi: "Hooray". Nút "Về bản đồ" (F10, P2.08), sticker và cổng phụ huynh F9 (P1.12) chưa làm ở P1.07.
 */
export function FinishScreen({
    payload,
    stars,
    sync,
    settings,
    onSettingsChange,
    onReplay,
}: {
    payload: PlayPayload;
    stars: number;
    sync: AnswerSync | null;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    onReplay: () => void;
}) {
    const text = lang.play.finish;
    const name = payload.student?.name ?? null;
    const runtime = usePlayRuntime(payload.voice, settings, onSettingsChange, { mood: 'cheer', tone: 'default', text: text.title });
    const status = useSyncStatus(sync);

    useEffect(() => {
        runtime.say(text.title, { mood: 'cheer' });
        runtime.celebrate();
        runtime.speak(text.speakWellDone);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function tapMimi() {
        runtime.say(text.mimiTap, { mood: 'cheer' });
        runtime.speak(text.speakHooray);
        runtime.celebrate();
    }

    const saveMessage =
        payload.mode === 'preview' || !sync
            ? null
            : status === 'rejected'
              ? lang.play.network.rejected
              : status === 'waiting'
                ? lang.play.network.waiting
                : status === 'sending'
                  ? text.saving
                  : text.saved;

    return (
        <>
            <PlayFrame
                header={<PlayHeader studentName={name} stars={stars} settings={runtime.settings} onSettingsChange={runtime.changeSettings} />}
                aside={<MimiCoach coach={runtime.coach} animated={runtime.settings.fx} onTap={tapMimi} />}
                notice={<SpeechNotice message={runtime.speechNotice} />}
            >
                <section className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-4 text-center lg:mt-10" data-testid="finish-screen">
                    <h1 className="text-mimi-ink text-4xl leading-tight font-extrabold lg:text-5xl">{text.title}</h1>
                    <p className="text-mimi-text text-xl font-bold">{fmt(text.learned, { count: String(payload.wordCount) })}</p>
                    <p
                        className="bg-mimi-star text-mimi-ink inline-flex items-center gap-2 rounded-full px-5 py-2 text-2xl font-extrabold"
                        aria-label={`${text.stars}: ${stars}`}
                    >
                        <Star className="size-6 fill-current" aria-hidden="true" />
                        {stars}
                    </p>
                    {saveMessage && (
                        <p role="status" className="text-mimi-text-muted text-sm font-semibold">
                            {saveMessage}
                        </p>
                    )}
                    <Button size="lg" fullWidth onClick={onReplay} className="max-w-[360px] lg:min-h-[68px] lg:text-[21px]">
                        {text.replay}
                    </Button>
                </section>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={runtime.settings.fx} />
        </>
    );
}
