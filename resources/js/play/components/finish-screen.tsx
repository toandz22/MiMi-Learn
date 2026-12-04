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
 * F8. Hoàn thành bài (canvas): ba sao hiện lần lượt, Mimi nhảy, "Hoàn thành!", số từ đã học, thẻ sticker mới, Chơi lại (→F3),
 * thẻ "Dành cho bố mẹ" (→F9, chỉ khi cô cho phụ huynh xem kết quả). Vào màn: confetti và đọc "Well done"; chạm Mimi: "Hooray".
 * `Chơi lại` ẩn khi cô tắt "Cho bé chơi lại nhiều lần" (E1). Chưa làm: "Về bản đồ" (F10, P2.08).
 */
export function FinishScreen({
    payload,
    stars,
    sync,
    settings,
    onSettingsChange,
    onReplay,
    onOpenParent = null,
}: {
    payload: PlayPayload;
    stars: number;
    sync: AnswerSync | null;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** `null` = cô tắt chơi lại nhiều lần: không vẽ nút `Chơi lại`. */
    onReplay: (() => void) | null;
    /** Mở cổng phụ huynh (F9). `null` = không có thẻ "Dành cho bố mẹ" (xem thử, cô không bật). */
    onOpenParent?: (() => void) | null;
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
                        <div role="img" aria-label={`${text.stars}: ${stars}`} className="mb-2 flex items-end gap-1.5 lg:gap-2">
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
                            data-testid="sticker-card"
                            className={cn(
                                'shadow-mimi-tile mt-1 flex items-center gap-3 rounded-3xl bg-white px-4 py-2.5 lg:mt-0 lg:gap-[18px] lg:self-start lg:rounded-[28px] lg:px-[22px] lg:py-3.5',
                                fx && 'animate-mimi-enter-delayed [animation-delay:1.6s]',
                            )}
                        >
                            <div className="relative grid size-16 place-items-center lg:size-[84px]">
                                {fx && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -inset-1.5 rounded-full opacity-55 animate-spin [animation-duration:6s] lg:-inset-[7px]"
                                        style={{ background: 'conic-gradient(var(--color-mimi-star), var(--color-mimi-pink), var(--color-mimi-teal), var(--color-mimi-star))' }}
                                    />
                                )}
                                <span className="relative grid size-14 place-items-center rounded-full bg-white lg:size-[74px]">
                                    <StickerCat className="size-11 lg:size-[58px]" />
                                </span>
                            </div>
                            <div className="text-left">
                                <p className="text-mimi-link text-[13px] font-extrabold tracking-[0.5px] lg:text-[15px]">{text.stickerNew}</p>
                                <p className="text-mimi-text text-[19px] leading-tight font-extrabold lg:text-[26px]">{text.stickerName}</p>
                            </div>
                        </div>
                        {saveMessage && (
                            <p role="status" className="text-mimi-text-muted text-sm font-semibold">
                                {saveMessage}
                            </p>
                        )}
                        {onReplay && (
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={onReplay}
                                className="mt-2 min-h-[58px] w-full text-lg lg:min-h-[72px] lg:w-auto lg:px-10 lg:text-[22px]"
                            >
                                <RotateCcw className="size-5 lg:size-6" strokeWidth={2.4} aria-hidden="true" />
                                {text.replay}
                            </Button>
                        )}
                        {onOpenParent && (
                            <div
                                data-testid="parent-card"
                                className="shadow-mimi-card flex w-full flex-col gap-2.5 rounded-[26px] bg-white p-3.5 text-center lg:w-auto lg:flex-row lg:items-center lg:gap-[18px] lg:self-start lg:px-[22px] lg:py-4"
                            >
                                <p className="text-mimi-chip-ink text-[15px] font-extrabold lg:text-[17px]">{text.parentTitle}</p>
                                <Button variant="outline" size="md" onClick={onOpenParent} className="min-h-12 text-base lg:min-h-[52px] lg:px-6 lg:text-[17px]">
                                    {text.parentOpen}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={fx} />
        </>
    );
}

/** Sticker "Chú mèo vàng" của canvas F8 (hình mèo cam). Phase 1 chỉ có một sticker cố định. */
function StickerCat({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 80 80" aria-hidden="true" className={className}>
            <polygon points="14,30 20,8 34,22" fill="#F2A65A" />
            <polygon points="66,30 60,8 46,22" fill="#F2A65A" />
            <circle cx="40" cy="44" r="26" fill="#F2A65A" />
            <circle cx="31" cy="42" r="3.5" fill="#1B2430" />
            <circle cx="49" cy="42" r="3.5" fill="#1B2430" />
            <polygon points="36,52 44,52 40,57" fill="#E8574A" />
            <path d="M40 57V61M40 61Q35 65 31 62M40 61Q45 65 49 62" stroke="#1B2430" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
    );
}
