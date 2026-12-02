import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '../hooks/use-media-query';
import { useSyncStatus } from '../hooks/use-sync-status';
import { type AnswerSync } from '../lib/answer-sync';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload } from '../types';
import { Confetti } from './confetti';
import { MimiCoach } from './mimi-coach';
import { PlayFrame, StarIcon } from './play-frame';
import { PlayHeader } from './play-header';
import { usePlayRuntime } from './play-runtime';

/**
 * F8. Hoàn thành bài (canvas): ba sao hiện lần lượt, Mimi nhảy, "Hoàn thành!", số từ đã học, tổng sao, Chơi lại (→F3).
 * Vào màn: confetti và đọc "Well done"; chạm Mimi: "Hooray". Chưa làm ở P1.07: sticker mới, "Về bản đồ" (F10, P2.08)
 * và thẻ "Dành cho bố mẹ" (F9, P1.12).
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
    const wide = useMediaQuery('(min-width: 1024px)');
    const fx = runtime.settings.fx;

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

    // Ba sao to nhỏ nhỏ (64/100/64 điện thoại, 80/128/80 laptop), hiện lần lượt.
    const crown = [
        { side: 64, wideSide: 80, delay: '0.3s' },
        { side: 100, wideSide: 128, delay: '0.65s' },
        { side: 64, wideSide: 80, delay: '1s' },
    ];

    return (
        <>
            <PlayFrame
                header={<PlayHeader variant="finish" studentName={name} settings={runtime.settings} onSettingsChange={runtime.changeSettings} />}
                notice={<SpeechNotice message={runtime.speechNotice} />}
            >
                <div
                    className="flex flex-1 flex-col items-center justify-center gap-2.5 text-center lg:flex-row lg:items-stretch lg:gap-16 lg:text-left"
                    data-testid="finish-screen"
                >
                    <div className="flex flex-col items-center justify-center gap-2.5 lg:w-[420px] lg:flex-none">
                        <div className="mb-2 flex items-end gap-1.5 lg:gap-2" aria-hidden="true">
                            {crown.map((star) => (
                                <div key={star.delay} className={cn(fx && 'animate-mimi-starin')} style={{ animationDelay: star.delay }}>
                                    <StarIcon size={wide ? star.wideSide : star.side} />
                                </div>
                            ))}
                        </div>
                        <MimiCoach coach={runtime.coach} animated={fx} onTap={tapMimi} layout="above" size={wide ? 300 : 150} hideBubble dance />
                    </div>

                    <div className="flex w-full flex-col items-center gap-2.5 lg:min-w-0 lg:flex-1 lg:items-start lg:justify-center lg:gap-[26px]">
                        <h1
                            className={cn(
                                'text-mimi-link text-[40px] leading-[1.05] font-extrabold lg:text-[72px]',
                                fx && 'animate-mimi-enter-delayed [animation-delay:1.2s]',
                            )}
                        >
                            {text.title}
                        </h1>
                        <p className="text-mimi-text-muted text-xl font-bold lg:text-[26px]">
                            {fmt(text.learned, { count: String(payload.wordCount) })}
                        </p>
                        <div
                            role="group"
                            aria-label={`${text.stars}: ${stars}`}
                            className={cn(
                                'shadow-mimi-tile flex items-center gap-3 rounded-3xl bg-white px-4 py-2.5 lg:gap-[18px] lg:rounded-[28px] lg:px-[22px] lg:py-3.5',
                                fx && 'animate-mimi-enter-delayed [animation-delay:1.6s]',
                            )}
                        >
                            <StarIcon size={wide ? 48 : 40} />
                            <div className="text-left">
                                <p className="text-mimi-link text-[13px] font-extrabold tracking-[0.5px] uppercase lg:text-[15px]">{text.stars}</p>
                                <p className="text-mimi-text text-[19px] leading-tight font-extrabold lg:text-[26px]">{stars}</p>
                            </div>
                        </div>
                        {saveMessage && (
                            <p role="status" className="text-mimi-text-muted text-sm font-semibold">
                                {saveMessage}
                            </p>
                        )}
                        <Button
                            size="lg"
                            onClick={onReplay}
                            className="mt-2 min-h-[58px] w-full text-lg lg:min-h-[72px] lg:w-auto lg:px-12 lg:text-[22px]"
                        >
                            <RotateCcw className="size-5 lg:size-6" strokeWidth={2.4} aria-hidden="true" />
                            {text.replay}
                        </Button>
                    </div>
                </div>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={fx} />
        </>
    );
}
