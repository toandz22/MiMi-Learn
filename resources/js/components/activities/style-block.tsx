import { useId, useState } from 'react';

import { MimiMascot, Select } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import { type StyleState } from '@/lib/activity-draft';
import { cn } from '@/lib/utils';
import { VISUAL_STYLES, visualStyle } from '@/lib/visual-styles';

const t = lang.activities.d6.style;

type Props = {
    /** Style đã làm ở máy chủ (Phase 1: mimi, forest). Các style còn lại của canvas hiện "Sắp có", không chọn được. */
    styles: readonly string[];
    state: StyleState;
    onToggleKidPick: (on: boolean) => void;
    onDefaultChange: (style: string) => void;
    onToggleStyle: (style: string) => void;
    /** Địa chỉ màn chơi mẫu của bài với một style (mở ở tab mới). Không truyền thì ẩn liên kết. */
    sampleHref?: (style: string) => string;
};

function styleName(code: string): string {
    return (t.names as Record<string, string>)[code] ?? code;
}

/**
 * D6: "Visual style cho bé" (canvas): công tắc `Cho bé tự chọn style`, `<select>` Style mặc định (đủ 9 style),
 * lưới 9 ô bật/tắt và khối điện thoại nhỏ "Bé sẽ thấy". Ô mặc định không tắt được; tắt công tắc thì mọi bé chơi style mặc định.
 */
export function StyleBlock({ styles, state, onToggleKidPick, onDefaultChange, onToggleStyle, sampleHref }: Props) {
    const id = useId();
    // Style đang xem ở khối "Bé sẽ thấy": chạm vào ô nào thì xem ô đó (canvas), mặc định là style mặc định.
    const [previewCode, setPreviewCode] = useState(state.visual_style);
    const pv = visualStyle(previewCode);
    const allowed = new Set(state.allowed_styles);

    return (
        <div className="shadow-mimi-lift border-mimi-pink-border flex flex-wrap items-start gap-5 rounded-3xl border-2 bg-white p-[22px]">
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3">
                <div>
                    <h2 className="text-xl font-extrabold">{t.title}</h2>
                    <p className="text-mimi-text-muted mt-0.5 text-sm leading-[1.45]">{t.hint}</p>
                </div>

                <div className="bg-mimi-page border-mimi-pink-border flex flex-wrap items-center justify-between gap-2.5 rounded-[18px] border-2 px-3.5 py-2.5">
                    <div className="min-w-0 flex-[1_1_200px]">
                        <div id={`${id}-pick`} className="text-[15px] font-extrabold">
                            {t.kidCanPick}
                        </div>
                        <div className="text-mimi-text-muted text-[13px] leading-[1.4]">{state.kid_can_pick_style ? t.kidNoteOn : t.kidNoteOff}</div>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={state.kid_can_pick_style}
                        aria-labelledby={`${id}-pick`}
                        onClick={() => onToggleKidPick(!state.kid_can_pick_style)}
                        className={cn(
                            'mimi-focus rounded-mimi-pill text-mimi-text min-h-11 min-w-[76px] cursor-pointer px-[18px] text-[15px] font-extrabold shadow-[0_3px_0_rgba(0,0,0,0.18)]',
                            state.kid_can_pick_style ? 'bg-mimi-teal' : 'bg-mimi-chip',
                        )}
                    >
                        {state.kid_can_pick_style ? t.kidCanPickOn : t.kidCanPickOff}
                    </button>
                </div>

                <Select
                    label={t.defaultLabel}
                    value={state.visual_style}
                    options={VISUAL_STYLES.map(({ code }) => ({
                        value: code,
                        label: styles.includes(code) ? styleName(code) : `${styleName(code)} (${t.tileSoon.toLowerCase()})`,
                        disabled: !styles.includes(code),
                    }))}
                    onChange={(event) => {
                        setPreviewCode(event.target.value);
                        onDefaultChange(event.target.value);
                    }}
                />

                <div className="text-sm font-extrabold">
                    {fmt(t.count, { count: String(allowed.size), total: String(VISUAL_STYLES.length) })}{' '}
                    <span className="text-mimi-text-muted font-bold">{t.countHint}</span>
                </div>

                <ul className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-2.5">
                    {VISUAL_STYLES.map((meta) => {
                        const available = styles.includes(meta.code);
                        const isDefault = meta.code === state.visual_style;
                        const on = allowed.has(meta.code);
                        const tag = !available ? t.tileSoon : isDefault ? t.tileDefault : on ? t.tileOn : t.tileOff;

                        return (
                            <li key={meta.code} className="flex">
                                <button
                                    type="button"
                                    aria-pressed={available ? on : undefined}
                                    aria-disabled={!available || undefined}
                                    data-style={meta.code}
                                    onClick={() => {
                                        if (!available) return;
                                        setPreviewCode(meta.code);
                                        if (!isDefault) onToggleStyle(meta.code);
                                    }}
                                    className={cn(
                                        'mimi-focus shadow-mimi-card flex w-full flex-col gap-1.5 rounded-[18px] border-[3px] p-2 text-left',
                                        available ? 'cursor-pointer' : 'cursor-not-allowed opacity-60',
                                        on || !available ? 'bg-white' : 'bg-mimi-gray-50 opacity-75',
                                        previewCode === meta.code ? 'border-mimi-pink' : on ? 'border-mimi-teal' : 'border-mimi-pink-border',
                                    )}
                                >
                                    <span className="relative block h-11 rounded-xl" style={{ background: meta.bg }}>
                                        <span
                                            className="absolute right-2 bottom-1.5 h-3 w-[26px] rounded-full shadow-[0_2px_0_rgba(0,0,0,0.2)]"
                                            style={{ background: meta.btn }}
                                        />
                                    </span>
                                    <span className="text-mimi-text text-sm leading-tight font-extrabold">{styleName(meta.code)}</span>
                                    <span
                                        className={cn(
                                            'text-xs font-extrabold',
                                            isDefault && available
                                                ? 'text-mimi-link'
                                                : on && available
                                                  ? 'text-mimi-teal-ink'
                                                  : 'text-mimi-text-muted',
                                        )}
                                    >
                                        {tag}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>

                {sampleHref && styles.includes(previewCode) && (
                    <a
                        href={sampleHref(previewCode)}
                        target="_blank"
                        rel="noopener"
                        data-testid="style-sample-link"
                        className="text-mimi-link hover:text-mimi-link-hover mimi-focus w-fit text-sm font-extrabold underline"
                    >
                        {t.sample}
                    </a>
                )}

                <p className="text-mimi-text-muted text-[13px] leading-[1.45]">{t.ageHint}</p>
            </div>

            <div className="mx-auto flex w-[164px] flex-none flex-col items-center gap-1.5" data-slot="style-preview">
                <div className="text-mimi-text-muted text-[13px] font-extrabold">{fmt(t.preview, { style: styleName(previewCode) })}</div>
                <div
                    className="border-mimi-text relative flex h-[260px] w-[150px] flex-col gap-2 overflow-hidden rounded-[26px] border-4 p-2.5 shadow-[0_5px_0_#18212c]"
                    style={{ background: pv.bg }}
                    aria-hidden="true"
                >
                    <div className="flex gap-1">
                        <span className="h-1.5 flex-1 rounded-sm" style={{ background: pv.btn }} />
                        <span className="h-1.5 flex-1 rounded-sm bg-white" />
                        <span className="h-1.5 flex-1 rounded-sm bg-white" />
                    </div>
                    <div className="mt-1 text-center text-[22px] leading-none font-extrabold" style={{ color: pv.ink }}>
                        cat
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                        {[0, 1, 2, 3].map((index) => (
                            <span
                                key={index}
                                data-shape={previewCode}
                                className="h-[46px] border-[3px]"
                                style={{
                                    borderRadius: pv.radius,
                                    background: index === 1 ? 'var(--color-mimi-teal-50)' : '#fff',
                                    borderColor: index === 1 ? 'var(--color-mimi-teal)' : pv.border,
                                }}
                            />
                        ))}
                    </div>
                    <div className="mt-auto flex items-end gap-1.5">
                        <MimiMascot size={40} crop="head" animated={false} />
                        <span className="h-[26px] flex-1 rounded-full shadow-[0_3px_0_rgba(0,0,0,0.22)]" style={{ background: pv.btn }} />
                    </div>
                    <span className="absolute top-[50px] -right-3.5 size-[46px] rounded-full opacity-55" style={{ background: pv.accent }} />
                </div>
            </div>
        </div>
    );
}
