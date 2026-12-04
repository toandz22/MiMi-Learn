import { Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { type ReactNode } from 'react';

import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type PlaySettings } from '../lib/settings';
import { StarIcon } from './play-frame';
import { SegmentedProgress } from './segmented-progress';

export const CHIP = 'shadow-[0_3px_0_var(--color-mimi-card-shadow)]';
export const WHITE_BUTTON = 'bg-white shadow-[0_4px_0_var(--color-mimi-card-shadow),0_10px_16px_-6px_rgb(143_45_95/0.2)]';

/** Nút tròn bật/tắt theo canvas: bật nền xanh ngọc nhạt, tắt trắng và mờ. Đích chạm ≥ 44px (laptop 46px). */
export function Toggle({
    on,
    onLabel,
    offLabel,
    onClick,
    children,
}: {
    on: boolean;
    onLabel: string;
    offLabel: string;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={on}
            aria-label={on ? onLabel : offLabel}
            onClick={onClick}
            className={cn(
                'mimi-focus text-mimi-teal-ink grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:translate-y-1 lg:size-[46px]',
                on ? 'bg-mimi-teal-50 shadow-mimi-card' : cn('opacity-55', WHITE_BUTTON),
            )}
        >
            {children}
        </button>
    );
}

export type PlayHeaderProps = {
    /** `ready` = F3 (logo), `playing` = F4 (nút thoát, thanh tiến độ, sao), `finish` = F8 (chỉ công tắc trên điện thoại). */
    variant: 'ready' | 'playing' | 'finish';
    studentName: string | null;
    stars?: number;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    progress?: { total: number; done: number };
    onExit?: () => void;
};

/**
 * Đầu màn chơi (canvas). Điện thoại: F3 logo + công tắc + "Bé: tên"; F4 nút X + tiến độ + sao + công tắc; F8 chỉ công tắc.
 * Laptop: thêm "Bé: tên" ở mọi màn, F8 có logo.
 */
export function PlayHeader({ variant, studentName, stars = 0, settings, onSettingsChange, progress, onExit }: PlayHeaderProps) {
    const text = lang.play;
    const playing = variant === 'playing';
    const showLogo = variant === 'ready' || variant === 'finish';

    const namePill = studentName && (
        <span
            data-testid="student-pill"
            className={cn(
                'text-mimi-text max-w-[9.5rem] shrink-0 truncate rounded-full bg-white px-3.5 py-[7px] text-[15px] font-extrabold lg:max-w-xs lg:px-[18px] lg:py-[9px] lg:text-[17px]',
                CHIP,
                // F4/F8 điện thoại không có chip tên (canvas): chỉ F3 có.
                variant !== 'ready' && 'hidden lg:block',
            )}
        >
            {fmt(text.studentLabel, { name: studentName })}
        </span>
    );

    return (
        <header className="relative z-10 flex items-center gap-2 lg:h-14 lg:flex-none lg:gap-[18px]">
            {playing && (
                <button
                    type="button"
                    aria-label={text.exit}
                    onClick={onExit}
                    className={cn(
                        'mimi-focus text-mimi-text grid size-11 shrink-0 cursor-pointer place-items-center rounded-full lg:size-12',
                        WHITE_BUTTON,
                    )}
                >
                    <X className="size-5 lg:size-[22px]" strokeWidth={3} aria-hidden="true" />
                </button>
            )}

            {showLogo && (
                <div className={cn('flex items-center gap-2.5 lg:gap-3', variant === 'finish' && 'hidden lg:flex')}>
                    <span
                        aria-hidden="true"
                        className="bg-mimi-teal text-mimi-text grid size-[30px] place-items-center rounded-[14px] text-base font-extrabold shadow-[0_3px_0_var(--color-mimi-teal-shadow)] lg:size-[38px] lg:rounded-2xl lg:text-xl"
                    >
                        M
                    </span>
                    <span className="text-base font-extrabold lg:text-xl">{text.brand}</span>
                </div>
            )}

            {playing && progress ? (
                <div className="min-w-0 flex-1 lg:mx-auto lg:max-w-[760px]">
                    <SegmentedProgress
                        total={progress.total}
                        done={progress.done}
                        label={text.progressLabel}
                        valueText={fmt(text.progressText, { done: String(progress.done), total: String(progress.total) })}
                    />
                </div>
            ) : (
                <div className="flex-1" />
            )}

            {playing && (
                <span
                    key={stars}
                    data-testid="star-count"
                    role="status"
                    aria-label={fmt(text.stars, { count: String(stars) })}
                    className={cn(
                        'text-mimi-text inline-flex shrink-0 items-center gap-[3px] rounded-full bg-white px-2.5 py-[5px] text-base font-extrabold lg:gap-1.5 lg:px-4 lg:py-[7px] lg:text-xl',
                        CHIP,
                        stars > 0 && settings.fx && 'animate-mimi-pop',
                    )}
                >
                    <StarIcon size={18} className="lg:size-6" />
                    {stars}
                </span>
            )}

            <Toggle on={settings.fx} onLabel={text.fxOn} offLabel={text.fxOff} onClick={() => onSettingsChange({ ...settings, fx: !settings.fx })}>
                <Sparkles className="size-5 lg:size-[22px]" strokeWidth={2.2} aria-hidden="true" />
            </Toggle>
            <Toggle
                on={settings.sound}
                onLabel={text.soundOn}
                offLabel={text.soundOff}
                onClick={() => onSettingsChange({ ...settings, sound: !settings.sound })}
            >
                {settings.sound ? (
                    <Volume2 className="size-5 lg:size-[22px]" strokeWidth={2.4} aria-hidden="true" />
                ) : (
                    <VolumeX className="size-5 lg:size-[22px]" strokeWidth={2.4} aria-hidden="true" />
                )}
            </Toggle>
            {namePill}
        </header>
    );
}
