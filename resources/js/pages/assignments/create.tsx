import { Head, Link, useForm } from '@inertiajs/react';
import { CircleAlert, Link as LinkIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { ActivityStepBar } from '@/components/activities/step-bar';
import { ActivityThumb } from '@/components/assignments/activity-thumb';
import { Button, Card, Checkbox, Input, MimiMascot, Select, type SelectOption } from '@/components/mimi';
import { VoicePicker } from '@/components/speech/voice-picker';
import { fmt, lang } from '@/lang';
import BuilderLayout from '@/layouts/builder-layout';
import { type VoiceSettings } from '@/lib/speech';
import { cn } from '@/lib/utils';

type ActivityOption = {
    id: number;
    title: string;
    games: string[];
    words_count: number;
    age_band: string | null;
    voice: VoiceSettings;
    has_unpublished_changes: boolean;
};

type Props = {
    activities: ActivityOption[];
    classrooms: { id: number; name: string; students_count: number }[];
    selected: { activity_id: number | null; classroom_id: number | null };
    defaultDueDate: string;
    today: string;
    openLinks: { count: number; limit: number };
    errors: Record<string, string>;
};

type FormData = {
    activity_id: number;
    classroom_id: number;
    due_date: string;
    accent: string;
    voice_gender: string;
    speech_rate: string;
    show_results_to_parent: boolean;
    allow_replay: boolean;
    kid_can_pick_style: boolean;
};

const t = lang.assignments.create;
const gameNames = lang.activities.d6.games.names as Record<string, string>;
const ageBands = lang.teacher.ageBand as Record<string, string>;

/**
 * E1. Giao bài cho lớp (canvas E1). Hình thức chỉ còn "Link cho phụ huynh" (TV đã hoãn). "Bé chọn tên trong danh sách lớp"
 * luôn bật, không tắt được. Giao bài = chụp bản cố định của bài + tạo link có token (máy chủ làm, `CreateAssignment`).
 */
export default function AssignmentCreate({ activities, classrooms, selected, defaultDueDate, today, openLinks }: Props) {
    const first = activities.find((a) => a.id === selected.activity_id) ?? activities[0];
    const form = useForm<FormData>({
        activity_id: selected.activity_id ?? first?.id ?? 0,
        classroom_id: selected.classroom_id ?? classrooms[0]?.id ?? 0,
        due_date: defaultDueDate,
        accent: first?.voice.accent ?? 'en-GB',
        voice_gender: first?.voice.gender ?? 'female',
        speech_rate: first?.voice.rate ?? 'slow',
        show_results_to_parent: true,
        allow_replay: false,
        kid_can_pick_style: true,
    });
    const [submitting, setSubmitting] = useState(false);

    const activity = activities.find((a) => a.id === form.data.activity_id) ?? first;
    const voice: VoiceSettings = { accent: form.data.accent, gender: form.data.voice_gender, rate: form.data.speech_rate } as VoiceSettings;
    const errors = form.errors as Record<string, string | undefined>;

    if (classrooms.length === 0 || activities.length === 0) {
        return (
            <BuilderLayout>
                <Head title={t.pageTitle} />
                <ActivityStepBar step="preview" activityId={null} title={t.pageTitle} exitHref={route('assignments.index')} />
                <main className="px-4 py-7 sm:px-10">
                    <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
                        <MimiMascot mood="idle" size={120} />
                        <p className="text-mimi-text text-xl font-extrabold">{classrooms.length === 0 ? t.noClassTitle : t.noActivityTitle}</p>
                        <p className="text-mimi-text-muted text-base">{classrooms.length === 0 ? t.noClassText : t.noActivityText}</p>
                        <Button asChild>
                            <Link href={classrooms.length === 0 ? route('classes.create') : route('activities.index')}>
                                {classrooms.length === 0 ? t.noClassAction : t.noActivityAction}
                            </Link>
                        </Button>
                    </Card>
                </main>
            </BuilderLayout>
        );
    }

    const classroomOptions: SelectOption[] = classrooms.map((c) => ({
        value: String(c.id),
        label: fmt(t.classroomOption, { name: c.name, count: String(c.students_count) }),
    }));
    const activityOptions: SelectOption[] = activities.map((a) => ({ value: String(a.id), label: a.title }));

    function changeActivity(id: number) {
        const next = activities.find((a) => a.id === id);
        form.setData((data) => ({
            ...data,
            activity_id: id,
            // Giọng của lần giao bắt đầu từ giọng của bài vừa chọn; cô đổi tiếp ở khối bên dưới.
            ...(next ? { accent: next.voice.accent, voice_gender: next.voice.gender, speech_rate: next.voice.rate } : {}),
        }));
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        setSubmitting(true);
        form.post(route('assignments.store'), { onFinish: () => setSubmitting(false) });
    }

    const meta = activity
        ? fmt(t.cardMeta, {
              games: activity.games.map((code) => gameNames[code] ?? code).join(', '),
              words: String(activity.words_count),
              age: (activity.age_band && ageBands[activity.age_band]) || '',
          }).replace(/ · $/, '')
        : '';

    return (
        <BuilderLayout>
            <Head title={t.pageTitle} />
            <ActivityStepBar
                step="preview"
                activityId={activity?.id ?? null}
                title={fmt(t.stepTitle, { title: activity?.title ?? '' })}
                saveStatus="saved"
                exitHref={activity ? route('activities.preview', activity.id) : route('assignments.index')}
            />

            <main className="px-4 py-7 sm:px-10">
                <div className="flex flex-wrap items-start gap-6">
                    <form
                        onSubmit={submit}
                        noValidate
                        className="shadow-mimi-lift border-mimi-pink-border box-border max-w-[640px] min-w-0 flex-[1_1_480px] rounded-3xl border-2 bg-white p-5 sm:p-7"
                    >
                        <div className="flex flex-col gap-[18px]">
                            <h1 className="text-[22px] font-extrabold">{t.heading}</h1>

                            {(errors.limit || errors.publish) && (
                                <p
                                    role="alert"
                                    className="bg-mimi-wrong-bg text-mimi-wrong-ink flex items-start gap-2 rounded-2xl px-4 py-3 text-base font-bold"
                                >
                                    <CircleAlert aria-hidden="true" className="mt-0.5 size-5 flex-none" />
                                    <span>{errors.limit ?? errors.publish}</span>
                                </p>
                            )}

                            <Select
                                label={t.classroom}
                                options={classroomOptions}
                                value={String(form.data.classroom_id)}
                                onChange={(event) => form.setData('classroom_id', Number(event.target.value))}
                                error={errors.classroom_id}
                            />

                            <div className="flex flex-col gap-2.5">
                                <div className="text-[15px] font-extrabold" id="kind-label">
                                    {t.kindLabel}
                                </div>
                                {/* Chỉ một hình thức (TV đã hoãn): thẻ đã chọn sẵn, không đổi được. */}
                                <div role="radiogroup" aria-labelledby="kind-label">
                                    <div
                                        role="radio"
                                        aria-checked="true"
                                        className="border-mimi-pink bg-mimi-pink-50 shadow-mimi-btn-soft flex items-start gap-3.5 rounded-[22px] border-[3px] p-4"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="border-mimi-pink bg-mimi-pink mt-0.5 size-[26px] flex-none rounded-full border-[3px]"
                                        />
                                        <div>
                                            <p className="flex items-center gap-2 text-lg font-extrabold">
                                                <LinkIcon aria-hidden="true" className="size-[22px] flex-none" strokeWidth={2.2} />
                                                {t.kindTitle}
                                            </p>
                                            <p className="text-mimi-text-muted mt-0.5 text-[15px] leading-[1.45]">{t.kindText}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Input
                                label={t.due}
                                type="date"
                                min={today}
                                value={form.data.due_date}
                                onChange={(event) => form.setData('due_date', event.target.value)}
                                hint={t.dueHint}
                                error={errors.due_date}
                            />

                            <div className="flex flex-col gap-2">
                                <h2 className="text-[15px] font-extrabold">{t.voiceTitle}</h2>
                                <p className="text-mimi-text-muted text-sm leading-[1.45]">{t.voiceHint}</p>
                                <VoicePicker
                                    value={voice}
                                    onChange={(next) =>
                                        form.setData((data) => ({ ...data, accent: next.accent, voice_gender: next.gender, speech_rate: next.rate }))
                                    }
                                />
                            </div>

                            <div className="flex flex-col gap-0.5">
                                {/* Luôn bật, không tắt được (quyết định đã chốt: bé không nhập tên tự do). */}
                                <Checkbox label={t.kidPicksName} checked disabled readOnly onChange={() => undefined} />
                                <p className="text-mimi-text-muted -mt-1 pl-9 text-sm">{t.kidPicksNameHint}</p>
                                <Checkbox
                                    label={t.showResults}
                                    checked={form.data.show_results_to_parent}
                                    onChange={(event) => form.setData('show_results_to_parent', event.target.checked)}
                                />
                                <Checkbox
                                    label={t.allowReplay}
                                    checked={form.data.allow_replay}
                                    onChange={(event) => form.setData('allow_replay', event.target.checked)}
                                />
                                <Checkbox
                                    label={t.kidPicksStyle}
                                    checked={form.data.kid_can_pick_style}
                                    onChange={(event) => form.setData('kid_can_pick_style', event.target.checked)}
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <div className="flex flex-wrap gap-3">
                                    <Button type="submit" disabled={submitting || form.processing}>
                                        <LinkIcon aria-hidden="true" className="size-5" strokeWidth={2.2} />
                                        {submitting ? t.submitting : t.submit}
                                    </Button>
                                </div>
                                <p
                                    className={cn(
                                        'text-sm',
                                        openLinks.count >= openLinks.limit ? 'text-mimi-wrong-ink font-bold' : 'text-mimi-text-muted',
                                    )}
                                >
                                    {fmt(t.openLinks, { count: String(openLinks.count), limit: String(openLinks.limit) })}
                                </p>
                            </div>
                        </div>
                    </form>

                    <aside className="shadow-mimi-lift border-mimi-pink-border box-border max-w-[420px] min-w-0 flex-[1_1_320px] self-start rounded-3xl border-2 bg-white p-6">
                        <h2 className="text-mimi-text-muted text-base font-extrabold">{t.cardTitle}</h2>
                        <div className="mt-3 flex items-center gap-3.5">
                            <ActivityThumb />
                            <div className="min-w-0">
                                <p className="text-[22px] leading-tight font-extrabold break-words">{activity?.title}</p>
                                <p className="text-mimi-text-muted text-[15px]">{meta}</p>
                            </div>
                        </div>
                        {activities.length > 1 && (
                            <Select
                                className="mt-4"
                                label={t.pickActivity}
                                options={activityOptions}
                                value={String(form.data.activity_id)}
                                onChange={(event) => changeActivity(Number(event.target.value))}
                                error={errors.activity_id}
                            />
                        )}
                        {activities.length === 1 && errors.activity_id && (
                            <p role="alert" className="text-mimi-wrong-ink mt-3 text-sm font-bold">
                                {errors.activity_id}
                            </p>
                        )}
                        <p className="text-mimi-text-muted mt-4 text-sm leading-normal">{t.snapshotNote}</p>
                        {activity?.has_unpublished_changes && (
                            <p className="text-mimi-text mt-2 text-sm leading-normal font-bold">{t.unpublishedNote}</p>
                        )}
                    </aside>
                </div>
            </main>
        </BuilderLayout>
    );
}
