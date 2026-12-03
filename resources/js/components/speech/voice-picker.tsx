import { Volume2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { SpeakerIcon } from '@/components/activities/icons';
import { cn } from '@/lib/utils';

import { Button, Select, type SelectOption } from '@/components/mimi';
import { useSpeech } from '@/hooks/use-speech';
import { lang } from '@/lang';
import {
    ACCENTS,
    GENDERS,
    isAccent,
    isGender,
    isRateLevel,
    RATE_LEVELS,
    type Accent,
    type SpeakResult,
    type SpeechRateLevel,
    type VoiceGender,
    type VoiceSettings,
} from '@/lib/speech';
import { getSpeechNotice } from '@/lib/speech/notice';

import { SpeechNotice } from './speech-notice';

const accentOptions: SelectOption[] = ACCENTS.map((value) => ({ value, label: lang.speech.accents[value] }));
const genderOptions: SelectOption[] = GENDERS.map((value) => ({ value, label: lang.speech.genders[value] }));
const rateOptions: SelectOption[] = RATE_LEVELS.map((value) => ({ value, label: lang.speech.rates[value] }));

export type VoicePickerProps = {
    value: VoiceSettings;
    onChange: (next: VoiceSettings) => void;
    /** Từ đọc khi bấm Nghe thử. */
    sampleText?: string;
    disabled?: boolean;
    className?: string;
    /**
     * `select` (mặc định): ba ô <select> (H1, E1). `pills`: ba nhóm nút chọn một như canvas D6
     * (Anh–Anh | Anh–Mỹ, Nữ | Nam, Chậm | Vừa | Thường) + nút Nghe thử.
     */
    variant?: 'select' | 'pills';
};

/**
 * Khối chọn giọng đọc dùng chung (D6, E1, H1): Giọng, Kiểu giọng, Tốc độ đọc, nút Nghe thử.
 * Là component có điều khiển (`value` + `onChange`); nơi dùng tự lưu vào bài (activity), lần giao hoặc tài khoản.
 * Ba ô đều là <select> thật. Máy không có giọng thì hiện thông báo nhẹ, không treo.
 */
export function VoicePicker({
    value,
    onChange,
    sampleText = lang.speech.previewWord,
    disabled = false,
    className,
    variant = 'select',
}: VoicePickerProps) {
    const id = useId();
    const { status, engine } = useSpeech();
    const [previewing, setPreviewing] = useState(false);
    const [lastResult, setLastResult] = useState<SpeakResult | null>(null);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            // Rời màn thì thôi đọc.
            engine.cancel();
        };
    }, [engine]);

    const pick = engine.select(value);
    const notice = getSpeechNotice({ state: { status }, match: pick.match, settings: value, lastResult });

    function update(patch: Partial<VoiceSettings>) {
        setLastResult(null);
        onChange({ ...value, ...patch });
    }

    async function preview() {
        setPreviewing(true);
        setLastResult(null);
        const result = await engine.speak(sampleText, value);
        if (!mounted.current) return;
        setPreviewing(false);
        // `cancelled` là do người dùng bấm lại hoặc đổi giọng, không phải lỗi.
        setLastResult(result === 'cancelled' || result === 'ended' ? null : result);
    }

    if (variant === 'pills') {
        return (
            <div data-slot="voice-picker" className={cn('flex flex-col gap-3.5', className)}>
                <PillGroup
                    label={lang.speech.voiceLabel}
                    options={accentOptions}
                    value={value.accent}
                    disabled={disabled}
                    onPick={(next) => isAccent(next) && update({ accent: next as Accent })}
                />
                <PillGroup
                    label={lang.speech.genderLabel}
                    options={genderOptions}
                    value={value.gender}
                    disabled={disabled}
                    onPick={(next) => isGender(next) && update({ gender: next as VoiceGender })}
                />
                <PillGroup
                    label={lang.speech.rateLabel}
                    options={rateOptions}
                    value={value.rate}
                    disabled={disabled}
                    onPick={(next) => isRateLevel(next) && update({ rate: next as SpeechRateLevel })}
                />
                <div>
                    <button
                        type="button"
                        onClick={preview}
                        disabled={disabled || status === 'unsupported' || previewing}
                        className="mimi-focus bg-mimi-pink-50 text-mimi-link shadow-mimi-btn-soft rounded-mimi-pill inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 px-6 text-[17px] font-extrabold whitespace-nowrap enabled:active:translate-y-1 enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-55"
                    >
                        <SpeakerIcon size={20} />
                        {previewing ? lang.speech.previewing : lang.speech.preview}
                    </button>
                </div>
                {status === 'loading' && <span className="text-mimi-text-muted text-sm">{lang.speech.notices.loading}</span>}
                <SpeechNotice message={notice} />
            </div>
        );
    }

    return (
        <div data-slot="voice-picker" className={className}>
            <div className="grid gap-4 sm:grid-cols-3">
                <Select
                    id={`${id}-accent`}
                    label={lang.speech.voiceLabel}
                    options={accentOptions}
                    value={value.accent}
                    disabled={disabled}
                    onChange={(event) => {
                        if (isAccent(event.target.value)) update({ accent: event.target.value as Accent });
                    }}
                />
                <Select
                    id={`${id}-gender`}
                    label={lang.speech.genderLabel}
                    options={genderOptions}
                    value={value.gender}
                    disabled={disabled}
                    onChange={(event) => {
                        if (isGender(event.target.value)) update({ gender: event.target.value as VoiceGender });
                    }}
                />
                <Select
                    id={`${id}-rate`}
                    label={lang.speech.rateLabel}
                    options={rateOptions}
                    value={value.rate}
                    disabled={disabled}
                    onChange={(event) => {
                        if (isRateLevel(event.target.value)) update({ rate: event.target.value as SpeechRateLevel });
                    }}
                />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button variant="secondary" size="sm" onClick={preview} disabled={disabled || status === 'unsupported' || previewing}>
                    <Volume2 aria-hidden="true" className="size-5" strokeWidth={3} />
                    {previewing ? lang.speech.previewing : lang.speech.preview}
                </Button>
                {status === 'loading' && <span className="text-mimi-text-muted text-sm">{lang.speech.notices.loading}</span>}
            </div>

            <SpeechNotice message={notice} className="mt-3" />
        </div>
    );
}

/** Nhóm nút chọn một (canvas D6): nút đang chọn hồng đặc, còn lại xám nhạt. */
function PillGroup({
    label,
    options,
    value,
    disabled,
    onPick,
}: {
    label: string;
    options: SelectOption[];
    value: string;
    disabled: boolean;
    onPick: (value: string) => void;
}) {
    const id = useId();

    return (
        <div role="radiogroup" aria-labelledby={id} className="flex flex-col gap-2">
            <div id={id} className="text-mimi-text text-[15px] font-extrabold">
                {label}
            </div>
            <div className="flex flex-wrap gap-2">
                {options.map((option) => {
                    const on = option.value === value;

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            disabled={disabled}
                            onClick={() => onPick(option.value)}
                            className={cn(
                                'mimi-focus rounded-mimi-pill min-h-11 cursor-pointer px-[18px] text-[15px] font-extrabold disabled:cursor-not-allowed disabled:opacity-55',
                                'shadow-mimi-btn-soft',
                                on ? 'bg-mimi-pink text-mimi-ink' : 'bg-mimi-chip text-mimi-chip-ink',
                            )}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
