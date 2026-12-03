import { Check, ChevronLeft, Play } from 'lucide-react';
import { useState } from 'react';

import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { visualStyle } from '@/lib/visual-styles';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload } from '../types';
import { usePlayRuntime } from './play-runtime';
import { styleName } from './style-chip';

/** Đầu Mimi của canvas F3S/F3SL (tai, mắt, miệng), vẽ nhỏ cho đầu màn và khung xem trước. */
function MimiHead({ size, className }: { size: number; className?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={className}>
            <path d="M30 34 L32 8 L54 26Z" fill="#DC71A5" />
            <path d="M90 34 L88 8 L66 26Z" fill="#DC71A5" />
            <ellipse cx="60" cy="62" rx="44" ry="40" fill="#DC71A5" />
            <ellipse cx="45" cy="58" rx="5.5" ry="7" fill="#3D0F26" />
            <ellipse cx="75" cy="58" rx="5.5" ry="7" fill="#3D0F26" />
            <path d="M52 78 Q60 88 68 78" stroke="#3D0F26" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
    );
}

/** Một ô xem trước nhỏ: nền của style và 4 ô đáp án đúng hình dạng (ô 2 và 4 là ô đúng, theo canvas). */
function Thumb({ code, large }: { code: string; large?: boolean }) {
    const meta = visualStyle(code);

    return (
        <span
            aria-hidden="true"
            className={cn('relative block rounded-[14px] lg:rounded-[18px]', large ? 'h-[78px] lg:h-[110px]' : 'h-[78px]')}
            style={{ background: meta.bg }}
        >
            <span className="absolute inset-2.5 grid grid-cols-2 gap-1.5 lg:inset-3.5 lg:gap-2">
                {[0, 1, 2, 3].map((n) => (
                    <span
                        key={n}
                        data-shape={code}
                        className="border-[3px]"
                        style={{
                            borderRadius: meta.radius,
                            background: n % 2 === 1 ? 'var(--color-mimi-teal-50)' : '#fff',
                            borderColor: n % 2 === 1 ? 'var(--color-mimi-teal)' : meta.border,
                        }}
                    />
                ))}
            </span>
        </span>
    );
}

/** Khung điện thoại lớn "Màn chơi của <tên> sẽ như vầy" (chỉ laptop, canvas F3SL). */
function PhonePreview({ code }: { code: string }) {
    const meta = visualStyle(code);

    return (
        <div
            data-testid="style-preview"
            data-style={code}
            aria-hidden="true"
            className="border-mimi-text relative flex h-[430px] w-[250px] flex-col gap-3.5 overflow-hidden rounded-[36px] border-[6px] p-4 shadow-[0_8px_0_#18212c]"
            style={{ background: meta.bg }}
        >
            <div className="flex gap-1.5">
                {[0, 1, 2].map((n) => (
                    <span key={n} className="h-[9px] flex-1 rounded-[5px] bg-white" />
                ))}
            </div>
            <div className="text-mimi-text mt-2 text-center text-[38px] leading-none font-extrabold">cat</div>
            <div className="grid grid-cols-2 gap-2.5">
                {[0, 1, 2, 3].map((n) => (
                    <span
                        key={n}
                        className="h-[82px] border-4"
                        style={{
                            borderRadius: meta.radius,
                            background: n === 1 ? 'var(--color-mimi-teal-50)' : '#fff',
                            borderColor: n === 1 ? 'var(--color-mimi-teal)' : meta.border,
                        }}
                    />
                ))}
            </div>
            <div className="mt-auto flex items-end gap-2">
                <MimiHead size={64} className="flex-none" />
                <span className="h-11 flex-1 rounded-full shadow-[0_4px_0_rgb(0_0_0/0.2)]" style={{ background: meta.btn }} />
            </div>
        </div>
    );
}

export type StyleScreenProps = {
    payload: PlayPayload;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** Bé chạm "Quay lại": về F3, không đổi gì. */
    onBack: () => void;
    /** Bé chạm "Chơi thôi": chốt style rồi vào trò đầu. */
    onConfirm: (style: string) => void;
};

/**
 * F3b. Bé chọn phong cách (canvas F3S, F3SL). Chỉ hiện các style cô đã bật; không thể chọn style cô chưa bật vì ô đó không có.
 * Chạm một ô = chọn (xem trước đổi ngay); `Chơi thôi, <style>` chốt và bắt đầu chơi (lần chạm này mở khóa âm thanh).
 * Trẻ chưa đọc được nhận biết style bằng hình xem trước, không dựa vào chữ.
 */
export function StyleScreen({ payload, settings, onSettingsChange, onBack, onConfirm }: StyleScreenProps) {
    const text = lang.play.style;
    const info = payload.style;
    const allowed = info?.allowed ?? [];
    const name = payload.student?.name ?? null;
    const [selected, setSelected] = useState(() => (info && allowed.includes(info.current) ? info.current : (allowed[0] ?? 'mimi')));
    const runtime = usePlayRuntime(payload.voice, settings, onSettingsChange, { mood: 'idle', tone: 'default', text: '' });

    function confirm() {
        runtime.unlock(); // lần chạm này mở khóa âm thanh cho ván chơi
        onConfirm(selected);
    }

    return (
        <div className="from-mimi-teal-50 to-mimi-pink-50 text-mimi-text min-h-dvh overflow-x-hidden bg-linear-to-b">
            <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-3 px-[18px] pt-[max(1.375rem,env(safe-area-inset-top))] pb-[max(1.375rem,env(safe-area-inset-bottom))] lg:gap-6 lg:px-16 lg:py-9">
                <div className="flex items-center justify-between gap-2.5 lg:gap-4">
                    <button
                        type="button"
                        onClick={onBack}
                        className="mimi-focus inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-base font-extrabold lg:min-h-12 lg:gap-2 lg:text-xl"
                    >
                        <ChevronLeft className="size-5 lg:size-6" strokeWidth={2.6} aria-hidden="true" />
                        {text.back}
                    </button>
                    {name && (
                        <span className="shadow-mimi-card inline-flex min-h-9 items-center rounded-full bg-white px-3.5 text-[15px] font-extrabold lg:min-h-11 lg:px-5 lg:text-[19px]">
                            {name}
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:gap-14">
                    <div className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-7">
                        <div className="flex items-center gap-3">
                            <MimiHead size={64} className="flex-none lg:hidden" />
                            <div>
                                <h1 className="text-[27px] leading-[1.15] font-extrabold lg:text-[52px] lg:leading-[1.1]">
                                    {name ? fmt(text.title, { name }) : text.titleNoName}
                                </h1>
                                <p className="mt-1 text-[15px] font-semibold text-[#2e3a4a] lg:mt-2.5 lg:text-[22px]">
                                    <span className="lg:hidden">{text.hint}</span>
                                    <span className="hidden lg:inline">{text.hintWide}</span>
                                </p>
                            </div>
                        </div>

                        <ul
                            aria-label={text.listLabel}
                            className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-3.5 lg:grid-cols-3 lg:gap-x-[22px] lg:gap-y-[26px]"
                        >
                            {allowed.map((code) => {
                                const on = code === selected;

                                return (
                                    <li key={code} className="flex">
                                        <button
                                            type="button"
                                            data-style={code}
                                            aria-pressed={on}
                                            aria-label={fmt(text.optionLabel, { name: styleName(code) })}
                                            onClick={() => setSelected(code)}
                                            className={cn(
                                                'mimi-focus relative flex w-full cursor-pointer flex-col gap-1 rounded-[22px] border-4 p-2 text-left lg:gap-1.5 lg:rounded-[28px] lg:border-[5px] lg:p-3',
                                                on
                                                    ? 'border-mimi-pink bg-mimi-pink-50 shadow-[0_4px_0_#b9a8b0] lg:shadow-[0_5px_0_#b9a8b0]'
                                                    : 'border-mimi-pink-border shadow-mimi-card bg-white',
                                            )}
                                        >
                                            <Thumb code={code} large />
                                            <span className="px-0.5 text-base leading-tight font-extrabold lg:px-1 lg:text-[21px]">
                                                {styleName(code)}
                                            </span>
                                            <span className="text-mimi-link min-h-[15px] px-0.5 text-xs font-extrabold lg:min-h-[19px] lg:px-1 lg:text-[15px]">
                                                {code === info?.default ? text.teacherPick : ''}
                                            </span>
                                            {on && (
                                                <span
                                                    aria-hidden="true"
                                                    className="bg-mimi-pink absolute -top-2.5 -right-2 grid size-8 place-items-center rounded-full shadow-[0_3px_0_var(--color-mimi-pink-shadow)] lg:-top-3 lg:-right-2.5 lg:size-[38px]"
                                                >
                                                    <Check className="text-mimi-ink size-[18px]" strokeWidth={3.4} />
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="mt-auto flex flex-col items-stretch gap-5 lg:mt-0 lg:w-[360px] lg:flex-none lg:items-center">
                        <div className="hidden flex-col items-center gap-5 lg:flex">
                            <p className="text-lg font-extrabold text-[#2e3a4a]">
                                {name ? fmt(text.previewTitle, { name }) : text.previewTitleNoName}
                            </p>
                            <PhonePreview code={selected} />
                        </div>
                        <button
                            type="button"
                            data-testid="style-go"
                            onClick={confirm}
                            className="bg-mimi-pink text-mimi-ink shadow-mimi-btn-pink mimi-focus inline-flex min-h-[62px] cursor-pointer items-center justify-center gap-2 rounded-full px-8 text-[21px] font-extrabold whitespace-nowrap transition-transform active:translate-y-1 active:shadow-none lg:min-h-[72px] lg:gap-3 lg:px-10 lg:text-[25px]"
                        >
                            <Play className="size-[26px] lg:size-[30px]" strokeWidth={2.4} aria-hidden="true" />
                            {fmt(text.go, { name: styleName(selected) })}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
