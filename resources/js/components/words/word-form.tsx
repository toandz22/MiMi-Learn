import { Link, useForm } from '@inertiajs/react';
import { Mic } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

import { Badge, Button, Card, CardTitle, Checkbox, Input, Select, type SelectOption } from '@/components/mimi';
import { VoicePicker } from '@/components/speech/voice-picker';
import { ageBandLabel } from '@/components/teacher/age-band';
import { lang } from '@/lang';
import { isAccent, isGender, isRateLevel, type VoiceSettings } from '@/lib/speech';

import { type WordFormData, type WordFormOptions, type WordFormVoice } from './types';
import { WordImageField } from './word-image-field';

const t = lang.words.form;

type FormValues = {
    headword: string;
    pos: string;
    ipa_gb: string;
    meaning_vi: string;
    example_sentence: string;
    example_vi: string;
    topic_id: string;
    unit_id: string;
    age_bands: string[];
    image: File | null;
    image_confirmed: boolean;
};

type Props = {
    /** Có `word` là sửa, không có là thêm mới. */
    word?: WordFormData;
    options: WordFormOptions;
    voice: WordFormVoice;
    /** Địa chỉ quay lại khi bấm `Hủy`. */
    cancelHref: string;
};

function initialVoice(voice: WordFormVoice): VoiceSettings {
    return {
        accent: isAccent(voice.accent) ? voice.accent : 'en-GB',
        gender: isGender(voice.gender) ? voice.gender : 'female',
        rate: isRateLevel(voice.rate) ? voice.rate : 'slow',
    };
}

/**
 * C6. Cô thêm từ mới hoặc sửa từ của mình: nhóm Từ vựng, Hình, Giọng đọc (chỉ giọng máy, không ghi âm).
 * Lưu bằng một yêu cầu nhiều phần (có ảnh); máy chủ xử lý ảnh trong queue.
 */
export function WordForm({ word, options, voice, cancelHref }: Props) {
    const editing = word !== undefined;
    const form = useForm<FormValues>({
        headword: word?.headword ?? '',
        pos: word?.pos ?? 'noun',
        ipa_gb: word?.ipa_gb ?? '',
        meaning_vi: word?.meaning_vi ?? '',
        example_sentence: word?.example_sentence ?? '',
        example_vi: word?.example_vi ?? '',
        topic_id: word?.topic_id ?? '',
        unit_id: word?.unit_id ?? '',
        age_bands: word?.age_bands ?? [],
        image: null,
        image_confirmed: false,
    });
    const { data, setData, errors, processing } = form;
    const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => initialVoice(voice));
    // Lỗi chặn lưu ngay ở trình duyệt (máy chủ cũng kiểm lại): chưa xác nhận bản quyền ảnh.
    const [confirmMissing, setConfirmMissing] = useState(false);

    const partOptions: SelectOption[] = options.parts.map((value) => ({
        value,
        label: (t.parts as Record<string, string>)[value] ?? value,
    }));

    function toggleAge(band: string, checked: boolean) {
        setData(
            'age_bands',
            options.ages.filter((value) => (value === band ? checked : data.age_bands.includes(value))),
        );
    }

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        if (data.image && !data.image_confirmed) {
            setConfirmMissing(true);

            return;
        }
        setConfirmMissing(false);

        // Máy chủ nhận PUT qua _method vì PHP không đọc nhiều phần (có tệp) ở yêu cầu PUT thật.
        const url = editing ? route('words.update', word.id) : route('words.store');
        form.transform(({ image, image_confirmed: confirmed, ...rest }) => ({
            ...rest,
            ...(image ? { image, image_confirmed: confirmed ? '1' : '0' } : {}),
            ...(editing ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true, preserveScroll: true });
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
            <p className="text-mimi-text-muted text-lg">{t.intro}</p>

            <Card className="flex flex-col gap-5">
                <CardTitle>{t.vocab.title}</CardTitle>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                        label={t.vocab.headword}
                        placeholder={t.vocab.headwordPlaceholder}
                        maxLength={100}
                        required
                        autoFocus={!editing}
                        autoCapitalize="none"
                        value={data.headword}
                        onChange={(e) => setData('headword', e.target.value)}
                        error={errors.headword}
                    />
                    <Select
                        label={t.vocab.pos}
                        options={partOptions}
                        required
                        value={data.pos}
                        onChange={(e) => setData('pos', e.target.value)}
                        error={errors.pos}
                    />
                </div>
                <p className="text-mimi-text-muted -mt-2 text-sm">{t.vocab.manualNote}</p>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <Input
                            label={t.vocab.ipa}
                            placeholder={t.vocab.ipaPlaceholder}
                            maxLength={150}
                            value={data.ipa_gb}
                            onChange={(e) => setData('ipa_gb', e.target.value)}
                            error={errors.ipa_gb}
                        />
                        {/* Tự điền phiên âm chưa có nguồn ở Phase 1: giữ chỗ, không hứa điều chưa làm. */}
                        <div>
                            <Button type="button" variant="outline" size="sm" disabled>
                                {t.vocab.autofill}
                                <Badge tone="pink">{lang.words.comingSoon}</Badge>
                            </Button>
                        </div>
                    </div>
                    <Input
                        label={t.vocab.meaning}
                        placeholder={t.vocab.meaningPlaceholder}
                        maxLength={255}
                        required
                        value={data.meaning_vi}
                        onChange={(e) => setData('meaning_vi', e.target.value)}
                        error={errors.meaning_vi}
                    />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                        label={t.vocab.example}
                        placeholder={t.vocab.examplePlaceholder}
                        maxLength={255}
                        value={data.example_sentence}
                        onChange={(e) => setData('example_sentence', e.target.value)}
                        error={errors.example_sentence}
                    />
                    <Input
                        label={t.vocab.exampleMeaning}
                        maxLength={255}
                        value={data.example_vi}
                        onChange={(e) => setData('example_vi', e.target.value)}
                        error={errors.example_vi}
                    />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Select
                        label={t.vocab.topic}
                        placeholder={t.vocab.topicPlaceholder}
                        options={options.topics}
                        required
                        value={data.topic_id}
                        onChange={(e) => setData('topic_id', e.target.value)}
                        error={errors.topic_id}
                    />
                    {options.units.length > 0 && (
                        <Select
                            label={t.vocab.unit}
                            placeholder={t.vocab.unitPlaceholder}
                            options={options.units}
                            value={data.unit_id}
                            onChange={(e) => setData('unit_id', e.target.value)}
                            error={errors.unit_id}
                        />
                    )}
                </div>
                <fieldset className="flex flex-col gap-1">
                    <legend className="text-mimi-text mb-1 text-[15px] font-extrabold">{t.vocab.age}</legend>
                    <div className="flex flex-wrap gap-x-6">
                        {options.ages.map((band) => (
                            <Checkbox
                                key={band}
                                label={ageBandLabel(band)}
                                checked={data.age_bands.includes(band)}
                                onChange={(e) => toggleAge(band, e.target.checked)}
                            />
                        ))}
                    </div>
                    <p className="text-mimi-text-muted text-sm">{t.vocab.ageHint}</p>
                    {errors.age_bands && <p className="text-mimi-wrong-ink text-sm font-bold">{errors.age_bands}</p>}
                </fieldset>
            </Card>

            <Card className="flex flex-col gap-5">
                <CardTitle>{t.image.title}</CardTitle>
                <WordImageField
                    file={data.image}
                    onFileChange={(file) => {
                        setData((previous) => ({ ...previous, image: file, image_confirmed: false }));
                        form.clearErrors('image', 'image_confirmed');
                        setConfirmMissing(false);
                    }}
                    confirmed={data.image_confirmed}
                    onConfirmedChange={(confirmed) => {
                        setData('image_confirmed', confirmed);
                        if (confirmed) setConfirmMissing(false);
                    }}
                    fileError={errors.image}
                    confirmError={confirmMissing || errors.image_confirmed ? t.image.confirmRequired : undefined}
                    currentImageUrl={word?.image_url ?? null}
                    currentState={word?.image_state ?? null}
                />
            </Card>

            <Card className="flex flex-col gap-5">
                <CardTitle>{t.voice.title}</CardTitle>
                <div className="flex flex-col gap-3">
                    <h3 className="text-mimi-text text-base font-extrabold">{t.voice.machine}</h3>
                    <VoicePicker value={voiceSettings} onChange={setVoiceSettings} sampleText={data.headword.trim() || undefined} />
                    <p className="text-mimi-text-muted text-sm">{t.voice.preview}</p>
                    <p className="text-mimi-text-muted text-sm">{t.voice.scopeNote}</p>
                </div>
                {/* Ghi âm và tải file âm thanh (C9) thuộc Phase 2 (P2.03). */}
                <div className="rounded-mimi-field border-mimi-pink-border flex items-start gap-3 border-2 border-dashed p-4">
                    <Mic aria-hidden="true" className="text-mimi-text-muted mt-0.5 size-6 shrink-0" />
                    <div className="min-w-0">
                        <h3 className="text-mimi-text flex flex-wrap items-center gap-2 text-base font-extrabold">
                            {t.voice.record}
                            <Badge tone="pink">{lang.words.comingSoon}</Badge>
                        </h3>
                        <p className="text-mimi-text-muted text-sm">{t.voice.recordText}</p>
                    </div>
                </div>
            </Card>

            {/* Gửi lên kho chung để duyệt: giữ chỗ, chưa làm ở Phase 1. */}
            <Checkbox
                disabled
                label={
                    <span className="flex flex-wrap items-center gap-2">
                        {t.share}
                        <Badge tone="pink">{lang.words.comingSoon}</Badge>
                    </span>
                }
            />

            <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={processing}>
                    {processing ? t.saving : t.save}
                </Button>
                <Button asChild variant="outline">
                    <Link href={cancelHref}>{t.cancel}</Link>
                </Button>
            </div>
        </form>
    );
}
