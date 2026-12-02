import { Sparkles, Star, Volume2, VolumeX } from 'lucide-react';
import { type ReactNode } from 'react';

import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type PlaySettings } from '../lib/settings';
import { SegmentedProgress } from './segmented-progress';

type ToggleProps = { on: boolean; onLabel: string; offLabel: string; onClick: () => void; children: ReactNode };

/** Nút tròn bật/tắt (đích chạm ≥ 44px; 46px ở laptop theo canvas). */
function Toggle({ on, onLabel, offLabel, onClick, children }: ToggleProps) {
    return (
        <button
            type="button"
            aria-pressed={on}
            aria-label={on ? onLabel : offLabel}
            onClick={onClick}
            className={cn(
                'mimi-focus border-mimi-pink-border grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 lg:size-[46px]',
                on ? 'text-mimi-ink shadow-mimi-card bg-white' : 'bg-mimi-pink-50 text-mimi-text-muted',
            )}
        >
            {children}
        </button>
    );
}

export type PlayHeaderProps = {
    studentName: string | null;
    stars: number;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** Thanh tiến độ; bỏ qua ở F3 và F8. */
    progress?: { total: number; done: number };
};

/** Đầu màn chơi: logo, "Bé: <tên>", sao, công tắc Âm thanh/Hiệu ứng, thanh tiến độ. */
export function PlayHeader({ studentName, stars, settings, onSettingsChange, progress }: PlayHeaderProps) {
    const text = lang.play;

    return (
        <header className="bg-mimi-page/95 border-mimi-pink-border sticky top-0 z-10 border-b-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur lg:px-8">
            <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-3">
                <div className="flex items-center gap-2 lg:gap-3">
                    <span className="text-mimi-ink text-base font-extrabold lg:text-xl">{text.brand}</span>
                    {studentName && (
                        <span className="bg-mimi-pink-50 text-mimi-ink max-w-[9rem] truncate rounded-full px-3 py-1 text-sm font-extrabold lg:ml-2 lg:max-w-xs lg:text-base">
                            {fmt(text.studentLabel, { name: studentName })}
                        </span>
                    )}
                    <div className="ml-auto flex items-center gap-1.5 lg:gap-3">
                        <span
                            key={stars}
                            data-testid="star-count"
                            role="status"
                            aria-label={fmt(text.stars, { count: String(stars) })}
                            className={cn(
                                'bg-mimi-star text-mimi-ink inline-flex items-center gap-1 rounded-full px-3 py-1 text-base font-extrabold',
                                stars > 0 && settings.fx && 'animate-mimi-pop',
                            )}
                        >
                            <Star className="size-4 fill-current" aria-hidden="true" />
                            {stars}
                        </span>
                        <Toggle
                            on={settings.sound}
                            onLabel={text.soundOn}
                            offLabel={text.soundOff}
                            onClick={() => onSettingsChange({ ...settings, sound: !settings.sound })}
                        >
                            {settings.sound ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
                        </Toggle>
                        <Toggle
                            on={settings.fx}
                            onLabel={text.fxOn}
                            offLabel={text.fxOff}
                            onClick={() => onSettingsChange({ ...settings, fx: !settings.fx })}
                        >
                            <Sparkles className="size-5" aria-hidden="true" />
                        </Toggle>
                    </div>
                </div>
                {progress && (
                    <div className="mx-auto w-full max-w-[760px]">
                        <SegmentedProgress
                            total={progress.total}
                            done={progress.done}
                            label={text.progressLabel}
                            valueText={fmt(text.progressText, { done: String(progress.done), total: String(progress.total) })}
                        />
                    </div>
                )}
            </div>
        </header>
    );
}
