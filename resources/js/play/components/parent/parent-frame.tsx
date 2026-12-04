import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { type ReactNode } from 'react';

import { lang } from '@/lang';
import { type PlaySettings } from '../../lib/settings';
import { Backdrop } from '../play-frame';
import { CHIP, Toggle } from '../play-header';

/**
 * Khung của các màn dành cho phụ huynh (F1, F9; canvas Parent, F1L, F9, F9L): nền hồng nhạt `mimi-page` (khác nền xanh ngọc của màn bé),
 * đầu màn có logo; laptop thêm hai công tắc và nhãn đen "Dành cho bố mẹ". Điện thoại ở F1 không có nhãn, F9 có nhãn nhưng không có công tắc.
 */
export function ParentFrame({
    badge,
    settings,
    onSettingsChange,
    decor = false,
    children,
}: {
    /** `always`: nhãn "Dành cho bố mẹ" ở mọi khung (F9); `wide`: chỉ laptop (F1). */
    badge: 'always' | 'wide';
    settings?: PlaySettings;
    onSettingsChange?: (settings: PlaySettings) => void;
    /** Vòng tròn và sao trang trí ở nền (chỉ laptop, theo canvas F1L). */
    decor?: boolean;
    children: ReactNode;
}) {
    const text = lang.play;

    return (
        <div className="play-frame bg-mimi-page text-mimi-text relative isolate min-h-dvh overflow-x-clip" data-testid="parent-frame">
            {decor && (
                <div className="hidden lg:block">
                    <Backdrop />
                </div>
            )}
            <div className="relative z-[1] mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-4 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] lg:gap-5 lg:px-16 lg:pt-6 lg:pb-9">
                <header className="flex items-center gap-2.5 lg:h-14 lg:flex-none lg:gap-[18px]">
                    <div className="flex items-center gap-2.5 lg:gap-3">
                        <span
                            aria-hidden="true"
                            className="bg-mimi-teal text-mimi-text grid size-8 place-items-center rounded-[14px] text-lg font-extrabold shadow-[0_3px_0_var(--color-mimi-teal-shadow)] lg:size-[38px] lg:rounded-2xl lg:text-xl"
                        >
                            M
                        </span>
                        <span className="text-lg font-extrabold lg:text-xl">{text.brand}</span>
                    </div>
                    <div className="flex-1" />
                    {settings && onSettingsChange && (
                        <div className="hidden items-center gap-[18px] lg:flex">
                            <Toggle
                                on={settings.fx}
                                onLabel={text.fxOn}
                                offLabel={text.fxOff}
                                onClick={() => onSettingsChange({ ...settings, fx: !settings.fx })}
                            >
                                <Sparkles className="size-[22px]" strokeWidth={2.2} aria-hidden="true" />
                            </Toggle>
                            <Toggle
                                on={settings.sound}
                                onLabel={text.soundOn}
                                offLabel={text.soundOff}
                                onClick={() => onSettingsChange({ ...settings, sound: !settings.sound })}
                            >
                                {settings.sound ? (
                                    <Volume2 className="size-[22px]" strokeWidth={2.4} aria-hidden="true" />
                                ) : (
                                    <VolumeX className="size-[22px]" strokeWidth={2.4} aria-hidden="true" />
                                )}
                            </Toggle>
                        </div>
                    )}
                    <span
                        className={`bg-mimi-text shrink-0 rounded-full px-3.5 py-1.5 text-sm font-extrabold text-white lg:px-[18px] lg:py-[9px] lg:text-[17px] ${CHIP} ${
                            badge === 'wide' ? 'hidden lg:inline-block' : ''
                        }`}
                    >
                        {text.pick.parentChip}
                    </span>
                </header>
                {children}
            </div>
        </div>
    );
}
