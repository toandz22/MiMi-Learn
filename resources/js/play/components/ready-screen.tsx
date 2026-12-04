import { Play, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { prefetchGame } from '../games/registry';
import { useMediaQuery } from '../hooks/use-media-query';
import { preloadImages } from '../lib/preload';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload } from '../types';
import { Confetti } from './confetti';
import { MimiCoach } from './mimi-coach';
import { PlayFrame } from './play-frame';
import { PlayHeader } from './play-header';
import { usePlayRuntime } from './play-runtime';
import { StyleChip } from './style-chip';

/**
 * F3. Sẵn sàng chơi (bật tiếng). "Bắt đầu chơi" là lần chạm mở khóa âm thanh (trình duyệt chặn tự phát).
 * Trong lúc chờ, tải trước hình và code của trò; không chặn quá lâu: hết thời gian chờ thì vẫn cho bắt đầu.
 * Bố cục theo canvas: điện thoại một cột (bong bóng, Mimi 220px, chữ, nút); laptop hai cột (Mimi 300px | chữ).
 * Chip "Phong cách" (P1.10) chỉ hiện khi cô bật ≥ 2 style cho bé chọn. `Đổi tên bé` (→F1, P1.12) dưới nút bắt đầu.
 */
export function ReadyScreen({
    payload,
    settings,
    onSettingsChange,
    styleCode,
    onChangeStyle,
    onChangeStudent,
    onStart,
}: {
    payload: PlayPayload;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** Style bé đang dùng (P1.10) và cách mở F3b; chip chỉ hiện khi cô cho bé chọn từ 2 style trở lên. */
    styleCode: string;
    onChangeStyle: () => void;
    /** `Đổi tên bé` (→F1). Không có (xem thử, bài không có F1) thì không vẽ liên kết. */
    onChangeStudent?: (() => void) | null;
    onStart: () => void;
}) {
    const text = lang.play.ready;
    const name = payload.student?.name ?? null;
    const playable = payload.questions.length > 0;
    const [loading, setLoading] = useState(playable);
    const wide = useMediaQuery('(min-width: 1024px)');

    const runtime = usePlayRuntime(
        payload.voice,
        settings,
        onSettingsChange,
        {
            mood: 'idle',
            tone: 'default',
            text: name ? fmt(text.mimiGreeting, { name }) : text.mimiGreetingNoName,
        },
        text.sleepy,
    );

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
                header={<PlayHeader variant="ready" studentName={name} settings={runtime.settings} onSettingsChange={runtime.changeSettings} />}
                notice={<SpeechNotice message={runtime.speechNotice} />}
            >
                <div className="flex flex-1 flex-col items-center justify-center gap-3 lg:flex-row lg:items-stretch lg:gap-[72px]">
                    <div className="flex w-full flex-col items-center justify-center lg:w-[340px] lg:flex-none">
                        <MimiCoach
                            coach={runtime.coach}
                            animated={runtime.settings.fx}
                            onTap={tapMimi}
                            layout="above"
                            size={wide ? 300 : 220}
                            bubbleClassName="text-mimi-link lg:text-mimi-ink"
                        />
                    </div>

                    <section className="flex w-full flex-col items-center gap-3 text-center lg:min-w-0 lg:flex-1 lg:items-start lg:justify-center lg:gap-[26px] lg:text-left">
                        <div className="flex flex-col gap-1.5 lg:max-w-[640px] lg:gap-[18px]">
                            <h1 className="text-mimi-text mt-1.5 text-[32px] leading-[1.15] font-extrabold text-balance lg:mt-0 lg:text-[60px] lg:leading-[1.1]">
                                {name ? fmt(text.title, { name }) : text.titleNoName}
                            </h1>
                            <p className="text-mimi-text-muted text-lg font-semibold lg:text-2xl">
                                {fmt(text.summary, { count: String(payload.wordCount), minutes: String(payload.estimatedMinutes) })}
                            </p>
                        </div>

                        {payload.mode === 'preview' && (
                            <p className="bg-mimi-star text-mimi-ink rounded-full px-4 py-1 text-sm font-extrabold">{lang.play.previewBanner}</p>
                        )}

                        <p className="text-mimi-gray-700 shadow-mimi-card flex w-full items-start gap-2.5 rounded-[22px] bg-white px-4 py-3 text-left text-[15px] leading-normal lg:max-w-[640px] lg:gap-3.5 lg:rounded-3xl lg:px-5 lg:py-4 lg:text-lg">
                            <Volume2 className="text-mimi-text size-[22px] shrink-0 lg:size-[26px]" strokeWidth={2.2} aria-hidden="true" />
                            <span>{wide ? text.soundReminderWide : text.soundReminder}</span>
                        </p>

                        {payload.style?.canChoose && <StyleChip code={styleCode} onClick={onChangeStyle} />}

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
                            className={cn(
                                'min-h-[62px] text-[21px] whitespace-nowrap lg:min-h-[76px] lg:w-auto lg:px-12 lg:text-[26px]',
                                playable && !loading && runtime.settings.fx && 'animate-mimi-btnp',
                            )}
                        >
                            <Play className="size-[26px] lg:size-[30px]" strokeWidth={2.4} aria-hidden="true" />
                            {loading && playable ? text.loading : text.start}
                        </Button>

                        {onChangeStudent && (
                            <button
                                type="button"
                                onClick={onChangeStudent}
                                className="mimi-focus text-mimi-link hover:text-mimi-link-hover min-h-11 cursor-pointer self-center text-[15px] font-extrabold underline underline-offset-2 lg:self-start lg:text-lg"
                            >
                                {text.changeStudent}
                            </button>
                        )}
                    </section>
                </div>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={runtime.settings.fx} />
        </>
    );
}
