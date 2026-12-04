import { Head, Link } from '@inertiajs/react';
import { Download, Link2 } from 'lucide-react';
import { useRef, useState } from 'react';

import { ResultStat } from '@/components/assignments/result-stat';
import { Badge, Button, Modal } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { copyText, selectContents } from '@/lib/clipboard';
import { formatDate, formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

type Status = 'submitted' | 'playing' | 'not_started';

type Props = {
    assignment: { id: number; title: string; classroom: string; due_at: string | null; status: 'open' | 'expired' | 'revoked' };
    stats: { attempts: number; completed: number; students: number; avgScorePercent: number | null; avgDurationSec: number | null };
    words: { wordId: number; headword: string; percent: number; answers: number; low: boolean }[];
    students: {
        id: number;
        name: string;
        status: Status;
        score: number | null;
        total: number | null;
        durationSec: number | null;
        attemptsCount: number;
    }[];
    zaloReminder: string | null;
};

const t = lang.assignments.results;

const statusBadge: Record<Status, { tone: 'pink' | 'teal' | 'neutral'; className?: string }> = {
    submitted: { tone: 'pink', className: 'shadow-mimi-pill-soft text-[13px]' },
    playing: { tone: 'teal', className: 'shadow-mimi-pill-teal text-[13px]' },
    not_started: { tone: 'neutral', className: 'bg-mimi-chip text-mimi-chip-ink shadow-mimi-pill-chip text-[13px]' },
};

/** 4 phút; dưới 1 phút thì ghi giây. */
function averageDuration(seconds: number | null): string {
    if (seconds === null) return t.stats.none;

    return seconds < 60 ? fmt(t.stats.seconds, { count: String(seconds) }) : fmt(t.stats.minutes, { count: String(Math.round(seconds / 60)) });
}

/**
 * E4. Kết quả cả lớp (canvas E4): 4 thẻ số, tỷ lệ đúng theo từ (từ nhiều bé sai tô đỏ), bảng từng bé,
 * `Tải kết quả` (CSV), `Nhắc nhóm Zalo` (tin nhắc để sao chép). Đáp án đúng chỉ có ở trang của cô.
 */
export default function AssignmentResults({ assignment, stats, words, students, zaloReminder }: Props) {
    const [reminderOpen, setReminderOpen] = useState(false);
    const remindDisabled = zaloReminder === null;
    const remindWhy = assignment.status !== 'open' ? t.remindDisabledClosed : t.remindDisabledNoOne;

    return (
        <AppLayout breadcrumbs={[{ title: lang.assignments.list.title, href: route('assignments.index') }]}>
            <Head title={t.pageTitle} />
            <PageContainer>
                <PageHeader
                    title={fmt(t.title, { title: assignment.title })}
                    description={
                        assignment.due_at
                            ? fmt(t.subtitle, { classroom: assignment.classroom, due: formatDate(assignment.due_at) })
                            : fmt(t.subtitleNoDue, { classroom: assignment.classroom })
                    }
                    actions={
                        <>
                            <Button asChild size="md" variant="outline">
                                {/* Tải tệp, không điều hướng Inertia. */}
                                <a href={route('assignments.results.export', assignment.id)} download>
                                    <Download aria-hidden="true" className="size-[18px]" strokeWidth={2.4} />
                                    {t.download}
                                </a>
                            </Button>
                            <div className="flex flex-col items-start gap-1">
                                <Button
                                    size="md"
                                    onClick={() => setReminderOpen(true)}
                                    disabled={remindDisabled}
                                    aria-describedby={remindDisabled ? 'remind-why' : undefined}
                                >
                                    <Link2 aria-hidden="true" className="size-[18px]" strokeWidth={2.4} />
                                    {t.remind}
                                </Button>
                                {remindDisabled && (
                                    <p id="remind-why" className="text-mimi-text-muted max-w-[240px] text-sm">
                                        {remindWhy}
                                    </p>
                                )}
                            </div>
                        </>
                    }
                />

                <section aria-label={t.stats.label} className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                    <ResultStat label={t.stats.attempts}>{stats.attempts}</ResultStat>
                    <ResultStat label={t.stats.completed}>
                        {stats.completed}/{stats.students}
                    </ResultStat>
                    <ResultStat label={t.stats.score}>{stats.avgScorePercent === null ? t.stats.none : `${stats.avgScorePercent}%`}</ResultStat>
                    <ResultStat label={t.stats.duration}>{averageDuration(stats.avgDurationSec)}</ResultStat>
                </section>

                <div className="flex flex-wrap items-start gap-5">
                    <section className="shadow-mimi-lift border-mimi-pink-border min-w-0 flex-[1_1_380px] rounded-3xl border-2 bg-white p-[22px]">
                        <h2 className="text-lg font-extrabold">{t.words.title}</h2>
                        <p className="text-mimi-text-muted mt-0.5 text-sm">{t.words.hint}</p>
                        {words.length === 0 ? (
                            <p className="text-mimi-text-muted mt-4 text-base">{t.words.empty}</p>
                        ) : (
                            <ul className="mt-4 flex flex-col gap-3">
                                {words.map((word) => (
                                    <li key={word.wordId} className="flex items-center gap-3">
                                        <span className="w-16 shrink-0 text-base font-extrabold break-words">{word.headword}</span>
                                        <div
                                            role="meter"
                                            aria-label={word.headword}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={word.percent}
                                            aria-valuetext={`${word.percent}%${word.low ? `, ${t.words.low}` : ''}`}
                                            className="bg-mimi-chip h-3.5 flex-1 overflow-hidden rounded-[7px]"
                                        >
                                            <div
                                                className={cn('h-full rounded-[7px]', word.low ? 'bg-mimi-wrong' : 'bg-mimi-pink')}
                                                style={{ width: `${word.percent}%` }}
                                            />
                                        </div>
                                        <span
                                            className={cn(
                                                'w-12 shrink-0 text-right text-[15px] font-extrabold',
                                                word.low ? 'text-mimi-wrong-ink' : 'text-mimi-link',
                                            )}
                                        >
                                            {word.percent}%
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section aria-label={t.table.label} className="min-w-0 flex-[1_1_420px]">
                        <div className="shadow-mimi-lift border-mimi-pink-border relative hidden overflow-x-auto rounded-3xl border-2 bg-white md:block">
                            <table className="w-full min-w-[480px] border-collapse text-base">
                                <thead>
                                    <tr className="text-mimi-text-muted text-sm">
                                        <th scope="col" className="px-4 py-3.5 text-left font-bold">
                                            {t.table.student}
                                        </th>
                                        <th scope="col" className="px-4 py-3.5 text-left font-bold">
                                            {t.table.status}
                                        </th>
                                        <th scope="col" className="px-4 py-3.5 text-left font-bold">
                                            {t.table.score}
                                        </th>
                                        <th scope="col" className="px-4 py-3.5 text-left font-bold">
                                            {t.table.duration}
                                        </th>
                                        <th scope="col" className="px-4 py-3.5">
                                            <span className="sr-only">{t.table.detail}</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.length === 0 && (
                                        <tr className="border-mimi-chip border-t-2">
                                            <td colSpan={5} className="text-mimi-text-muted px-4 py-6 text-center">
                                                {t.table.empty}
                                            </td>
                                        </tr>
                                    )}
                                    {students.map((student) => {
                                        const badge = statusBadge[student.status];

                                        return (
                                            <tr key={student.id} className="border-mimi-chip border-t-2">
                                                <th scope="row" className="px-4 py-3.5 text-left font-extrabold">
                                                    {student.name}
                                                </th>
                                                <td className="px-4 py-3.5">
                                                    <Badge tone={badge.tone} className={badge.className}>
                                                        {t.table[`status_${student.status}`]}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {student.status === 'submitted' ? (
                                                        <>
                                                            {student.score}/{student.total}
                                                            {student.attemptsCount > 1 && (
                                                                <span className="text-mimi-text-muted ml-1.5 text-sm">
                                                                    ({fmt(t.table.replays, { count: String(student.attemptsCount) })})
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        t.stats.none
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {student.status === 'submitted' ? formatDuration(student.durationSec ?? 0) : t.stats.none}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {student.status === 'submitted' && (
                                                        <Link
                                                            href={route('assignments.results.student', [assignment.id, student.id])}
                                                            className="text-mimi-link hover:text-mimi-link-hover mimi-focus inline-flex min-h-11 items-center rounded font-extrabold"
                                                        >
                                                            {t.table.detail}
                                                            <span className="sr-only"> {student.name}</span>
                                                        </Link>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Điện thoại: mỗi bé một thẻ, cùng các khối của bảng (tên, trạng thái, điểm, thời gian, Chi tiết). */}
                        <ul className="flex flex-col gap-2.5 md:hidden">
                            {students.length === 0 && <li className="text-mimi-text-muted py-4 text-center">{t.table.empty}</li>}
                            {students.map((student) => {
                                const badge = statusBadge[student.status];

                                return (
                                    <li
                                        key={student.id}
                                        className="shadow-mimi-lift border-mimi-pink-border flex flex-col gap-2 rounded-3xl border-2 bg-white p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-lg font-extrabold break-words">{student.name}</span>
                                            <Badge tone={badge.tone} className={badge.className}>
                                                {t.table[`status_${student.status}`]}
                                            </Badge>
                                        </div>
                                        {student.status === 'submitted' && (
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-base">
                                                    <span className="text-mimi-text-muted">{t.table.score}: </span>
                                                    <b>
                                                        {student.score}/{student.total}
                                                    </b>
                                                    {student.attemptsCount > 1 && (
                                                        <span className="text-mimi-text-muted ml-1.5 text-sm">
                                                            ({fmt(t.table.replays, { count: String(student.attemptsCount) })})
                                                        </span>
                                                    )}
                                                    <span className="text-mimi-text-muted"> · {t.table.duration}: </span>
                                                    <b>{formatDuration(student.durationSec ?? 0)}</b>
                                                </p>
                                                <Link
                                                    href={route('assignments.results.student', [assignment.id, student.id])}
                                                    className="text-mimi-link hover:text-mimi-link-hover mimi-focus inline-flex min-h-11 items-center rounded font-extrabold"
                                                >
                                                    {t.table.detail}
                                                    <span className="sr-only"> {student.name}</span>
                                                </Link>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </div>
            </PageContainer>

            {zaloReminder !== null && <ReminderModal open={reminderOpen} onOpenChange={setReminderOpen} message={zaloReminder} />}
        </AppLayout>
    );
}

/** Tin nhắc nhóm Zalo để sao chép. Có dự phòng khi trình duyệt chặn clipboard (như E2): bôi đen sẵn để cô bấm giữ. */
function ReminderModal({ open, onOpenChange, message }: { open: boolean; onOpenChange: (open: boolean) => void; message: string }) {
    const box = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

    async function copy() {
        const ok = await copyText(message);
        if (!ok) selectContents(box.current);
        setState(ok ? 'copied' : 'failed');
    }

    return (
        <Modal
            open={open}
            onOpenChange={(next) => {
                if (!next) setState('idle');
                onOpenChange(next);
            }}
            title={t.reminder.title}
            description={t.reminder.text}
            footer={
                <Button size="md" onClick={() => void copy()}>
                    {state === 'copied' ? t.reminder.copied : t.reminder.copy}
                </Button>
            }
        >
            <div
                ref={box}
                role="textbox"
                aria-readonly="true"
                aria-multiline="true"
                aria-label={t.reminder.label}
                tabIndex={0}
                className="bg-mimi-zalo-bg shadow-mimi-zalo mimi-focus rounded-[22px] px-5 py-[18px] text-[17px] leading-[1.55] break-words whitespace-pre-line"
            >
                {message}
            </div>
            <p role="status" className={cn('mt-3 text-sm font-bold', state === 'failed' ? 'text-mimi-wrong-ink' : 'sr-only')}>
                {state === 'failed' ? t.reminder.copyFailed : state === 'copied' ? t.reminder.copied : ''}
            </p>
        </Modal>
    );
}
