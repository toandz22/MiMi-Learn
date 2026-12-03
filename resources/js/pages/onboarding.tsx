import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, LoaderCircle } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

import { Button, Card, Input, MimiMascot, type MimiMood } from '@/components/mimi';
import { ageBandLabel } from '@/components/teacher/age-band';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';

const t = lang.onboarding;

type Step = 1 | 2 | 3;

type OnboardingProps = {
    step: Step;
    ageBands: string[];
    /** Nhóm tuổi đã lưu (bước 2) hoặc nhóm bật sẵn (bước 1). */
    selectedAgeBands: string[];
};

/** Thanh 3 đoạn: hồng khi đã tới bước đó. Không chỉ dựa vào màu: có chữ "Bước n/3" ngay trên. */
function StepBar({ step }: { step: Step }) {
    return (
        <div role="progressbar" aria-label={t.progressLabel} aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} className="flex gap-2">
            {[1, 2, 3].map((n) => (
                <span key={n} className={cn('h-2.5 flex-1 rounded-full', n <= step ? 'bg-mimi-pink' : 'bg-mimi-pink-border')} />
            ))}
        </div>
    );
}

/** Bước 1: nhóm tuổi (chọn nhiều). Nút bật/tắt có dấu tích, không chỉ đổi màu. */
function AgeBandsStep({ ageBands, selected }: { ageBands: string[]; selected: string[] }) {
    const { data, setData, put, processing, errors } = useForm<{ age_bands: string[] }>({ age_bands: selected });

    const toggle = (value: string) =>
        setData('age_bands', data.age_bands.includes(value) ? data.age_bands.filter((v) => v !== value) : [...data.age_bands, value]);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        put(route('onboarding.age-bands'));
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
            <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">{t.step1.legend}</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                    {ageBands.map((value) => {
                        const on = data.age_bands.includes(value);
                        return (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggle(value)}
                                className={cn(
                                    'mimi-focus rounded-mimi-tile flex min-h-16 cursor-pointer items-center justify-center gap-2 border-2 px-4 text-xl font-extrabold transition-transform duration-100 active:translate-y-1',
                                    on
                                        ? 'border-mimi-pink bg-mimi-pink text-mimi-ink shadow-mimi-tile-selected'
                                        : 'border-mimi-pink-border text-mimi-text shadow-mimi-tile bg-white',
                                )}
                            >
                                {on && <Check className="size-5" aria-hidden="true" />}
                                {ageBandLabel(value)}
                            </button>
                        );
                    })}
                </div>
                {errors.age_bands && (
                    <p role="alert" className="text-mimi-wrong-ink animate-mimi-shake text-base font-bold">
                        {errors.age_bands}
                    </p>
                )}
            </fieldset>

            <Button type="submit" disabled={processing} className="sm:self-start">
                {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                {t.step1.next}
            </Button>
        </form>
    );
}

/** Bước 2: tên lớp đầu tiên. `Bỏ qua` vẫn sang bước 3. */
function ClassroomStep({ firstBand }: { firstBand: string }) {
    const { data, setData, post, processing, errors } = useForm({ name: '' });
    const [skipping, setSkipping] = useState(false);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('onboarding.classroom'));
    };

    const skip = () => router.post(route('onboarding.classroom.skip'), {}, { onStart: () => setSkipping(true), onFinish: () => setSkipping(false) });

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
            <Input
                label={t.step2.name}
                placeholder={fmt(t.step2.placeholder, { band: ageBandLabel(firstBand) })}
                maxLength={100}
                autoFocus
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                error={errors.name}
            />
            <p className="text-mimi-text-muted -mt-3 text-sm">{t.step2.note}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit" disabled={processing || skipping}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.step2.create}
                </Button>
                <Button type="button" variant="outline" disabled={processing || skipping} onClick={skip}>
                    {t.step2.skip}
                </Button>
            </div>
        </form>
    );
}

/** Bước 3: xong. Hai lối ra: tổng quan (B1) hoặc tạo bài đầu tiên (D1, tạm là trang "Sắp có" tới P1.08). */
function DoneStep() {
    return (
        <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
                <Link href={route('dashboard')}>{t.step3.dashboard}</Link>
            </Button>
            <Button asChild variant="secondary">
                <Link href={route('activities.index')}>{t.step3.createActivity}</Link>
            </Button>
        </div>
    );
}

const content: Record<Step, { title: string; text: string; mood: MimiMood }> = {
    1: { title: t.step1.title, text: t.step1.text, mood: 'idle' },
    2: { title: t.step2.title, text: t.step2.text, mood: 'happy' },
    3: { title: t.step3.title, text: t.step3.text, mood: 'cheer' },
};

/** A5. Làm quen lần đầu 3 bước. Máy chủ giữ bước hiện tại nên tải lại trang không mất chỗ. */
export default function Onboarding({ step, ageBands, selectedAgeBands }: OnboardingProps) {
    const { name } = usePage<SharedData>().props;
    const current = content[step];

    return (
        <>
            <Head title={t.pageTitle} />
            <div className="bg-mimi-page text-mimi-text flex min-h-dvh flex-col items-center px-4 py-6 sm:py-10">
                <div className="flex w-full max-w-[640px] flex-col gap-6">
                    <Link href={route('home')} aria-label={t.logoLabel} className="mimi-focus rounded-mimi-pill flex w-fit items-center gap-2">
                        <MimiMascot size={44} animated={false} label="" />
                        <span className="text-2xl font-extrabold">{name}</span>
                    </Link>

                    <div className="flex flex-col gap-2">
                        <p className="text-mimi-text-muted text-base font-extrabold">{fmt(t.stepOf, { step: String(step) })}</p>
                        <StepBar step={step} />
                    </div>

                    <Card padding="lg" className="relative flex flex-col gap-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <h1 className="text-3xl leading-tight font-extrabold text-balance">{current.title}</h1>
                                <p className="text-mimi-text-muted mt-2 text-lg">{current.text}</p>
                            </div>
                            <div aria-hidden="true" className="hidden shrink-0 sm:block">
                                <MimiMascot mood={current.mood} size={96} label="" />
                            </div>
                        </div>

                        {step === 1 && <AgeBandsStep key="age" ageBands={ageBands} selected={selectedAgeBands} />}
                        {step === 2 && <ClassroomStep key="class" firstBand={selectedAgeBands[0] ?? ''} />}
                        {step === 3 && <DoneStep key="done" />}
                    </Card>
                </div>
            </div>
        </>
    );
}
