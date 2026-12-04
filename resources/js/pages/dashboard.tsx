import { Head, Link } from '@inertiajs/react';

import { Badge, Button, Card, CardTitle, MimiMascot } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';

type Props = {
    stats: { classes: number; open_assignments: number; students_played_this_week: number; drafts: number };
    assignments: { id: number; title: string; classroom: string; due_at: string | null; played: number; total: number }[];
    confused_words: string[];
};

const t = lang.teacher.dashboard;

/** B1. Tổng quan của cô giáo. Không có thẻ "chơi trên lớp bằng TV" (chế độ TV đã hoãn). */
export default function Dashboard({ stats, assignments, confused_words }: Props) {
    const cards = [
        { label: t.stats.classes, value: stats.classes, tone: 'pink' as const },
        { label: t.stats.openAssignments, value: stats.open_assignments, tone: 'teal' as const },
        { label: t.stats.playedThisWeek, value: stats.students_played_this_week, tone: 'pink' as const },
        { label: t.stats.drafts, value: stats.drafts, tone: 'teal' as const },
    ];

    return (
        <AppLayout>
            <Head title={t.pageTitle} />
            <PageContainer>
                <div className="flex items-center justify-between gap-6">
                    <div className="min-w-0 flex-1">
                        <PageHeader
                            title={t.greeting}
                            description={t.subtitle}
                            actions={
                                <Button asChild>
                                    {/* D1 chưa làm (P1.08): tạm tới trang "Sắp có". */}
                                    <Link href={route('activities.new')}>{t.createActivity}</Link>
                                </Button>
                            }
                        />
                    </div>
                    <div className="hidden shrink-0 lg:block">
                        <MimiMascot mood="happy" size={120} />
                    </div>
                </div>

                <section aria-label={t.pageTitle} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cards.map((card) => (
                        <Card key={card.label} tone={card.tone} padding="md" className="flex flex-col gap-1">
                            <span className="text-mimi-ink text-4xl font-extrabold" data-testid="stat-value">
                                {card.value}
                            </span>
                            <span className="text-mimi-text text-base font-bold">{card.label}</span>
                        </Card>
                    ))}
                </section>

                <Card>
                    <div className="flex items-center justify-between gap-4">
                        <CardTitle>{t.assignments.title}</CardTitle>
                        <Link
                            href={route('assignments.index')}
                            className="text-mimi-link hover:text-mimi-link-hover mimi-focus rounded font-extrabold"
                        >
                            {t.assignments.viewAll}
                        </Link>
                    </div>

                    {assignments.length === 0 ? (
                        <div className="mt-4 flex flex-col items-center gap-3 py-6 text-center">
                            <MimiMascot mood="idle" size={100} />
                            <p className="text-mimi-text text-lg font-extrabold">{t.assignments.emptyTitle}</p>
                            <p className="text-mimi-text-muted max-w-md text-base">{t.assignments.emptyText}</p>
                            <Button asChild size="md">
                                <Link href={route('activities.new')}>{t.createActivity}</Link>
                            </Button>
                        </div>
                    ) : (
                        <>
                            <table className="mt-4 hidden w-full text-left md:table">
                                <thead>
                                    <tr className="text-mimi-text-muted border-mimi-pink-border border-b-2 text-sm">
                                        <th className="py-2 pr-4 font-extrabold">{t.assignments.columns.activity}</th>
                                        <th className="py-2 pr-4 font-extrabold">{t.assignments.columns.classroom}</th>
                                        <th className="py-2 pr-4 font-extrabold">{t.assignments.columns.due}</th>
                                        <th className="py-2 pr-4 font-extrabold">{t.assignments.columns.played}</th>
                                        <th className="py-2" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {assignments.map((row) => (
                                        <tr key={row.id} className="border-mimi-pink-border border-b last:border-b-0">
                                            <td className="text-mimi-text py-3 pr-4 font-bold">{row.title}</td>
                                            <td className="py-3 pr-4">{row.classroom}</td>
                                            <td className="py-3 pr-4">{row.due_at ? formatDate(row.due_at) : t.assignments.noDue}</td>
                                            <td className="py-3 pr-4 font-bold">
                                                {row.played}/{row.total}
                                            </td>
                                            <td className="py-3 text-right">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={route('assignments.results', row.id)}>{t.assignments.viewResults}</Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <ul className="mt-4 flex flex-col gap-3 md:hidden">
                                {assignments.map((row) => (
                                    <li key={row.id} className="rounded-mimi-field border-mimi-pink-border flex flex-col gap-2 border-2 p-4">
                                        <p className="text-mimi-text text-lg font-extrabold">{row.title}</p>
                                        <p className="text-mimi-text-muted text-sm">
                                            {row.classroom} · {row.due_at ? formatDate(row.due_at) : t.assignments.noDue}
                                        </p>
                                        <p className="text-mimi-text text-sm font-bold">
                                            {t.assignments.columns.played}: {row.played}/{row.total}
                                        </p>
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={route('assignments.results', row.id)}>{t.assignments.viewResults}</Link>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </Card>

                <Card tone="teal">
                    <CardTitle>{t.confused.title}</CardTitle>
                    {confused_words.length === 0 ? (
                        <p className="text-mimi-text-muted mt-2 text-base">{t.confused.empty}</p>
                    ) : (
                        <>
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {confused_words.map((word) => (
                                    <li key={word}>
                                        <Badge tone="solid" className="text-base">
                                            {word}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-mimi-text-muted mt-3 text-base">{t.confused.text}</p>
                        </>
                    )}
                </Card>
            </PageContainer>
        </AppLayout>
    );
}
