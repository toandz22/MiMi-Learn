import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Badge, Button, Card, CardTitle, MimiMascot, Tabs, TabsList, TabsTrigger } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';

type Tab = 'draft' | 'published';

type ActivityRow = {
    id: number;
    title: string;
    words_count: number;
    games_count: number;
    updated_at: string | null;
    version: number | null;
    has_unpublished_changes: boolean;
};

type Props = {
    tab: Tab;
    counts: Record<Tab, number>;
    activities: { data: ActivityRow[]; meta: { current_page: number; last_page: number; total: number } };
};

const t = lang.activities;

function formatDate(iso: string | null): string {
    if (!iso) return '';

    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

/** "Bài của tôi": tab Nháp và Đã xuất bản. Cô chỉ thấy bài của mình (policy ở máy chủ). */
export default function ActivitiesIndex({ tab, counts, activities }: Props) {
    const { current_page: page, last_page: lastPage } = activities.meta;

    function visit(next: Tab, nextPage?: number) {
        router.get(
            route('activities.index'),
            { tab: next, ...(nextPage && nextPage > 1 ? { page: nextPage } : {}) },
            { preserveScroll: nextPage === undefined },
        );
    }

    return (
        <AppLayout breadcrumbs={[{ title: t.title, href: route('activities.index') }]}>
            <Head title={t.title} />
            <PageContainer>
                <PageHeader
                    title={t.title}
                    description={t.description}
                    actions={
                        <Button asChild>
                            <Link href={route('activities.new')}>{t.create}</Link>
                        </Button>
                    }
                />

                <Tabs value={tab} onValueChange={(value) => visit(value as Tab)}>
                    <TabsList aria-label={t.list.tabsLabel}>
                        {(['draft', 'published'] as const).map((key) => (
                            <TabsTrigger key={key} value={key}>
                                {t.list.tabs[key]} ({counts[key]})
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                {activities.data.length === 0 ? (
                    <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
                        <MimiMascot mood="idle" size={120} />
                        <p className="text-mimi-text text-xl font-extrabold">
                            {tab === 'draft' ? t.list.emptyDraftTitle : t.list.emptyPublishedTitle}
                        </p>
                        <p className="text-mimi-text-muted text-base">{tab === 'draft' ? t.list.emptyDraftText : t.list.emptyPublishedText}</p>
                        <Button asChild>
                            <Link href={route('activities.new')}>{t.create}</Link>
                        </Button>
                    </Card>
                ) : (
                    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {activities.data.map((activity) => (
                            <li key={activity.id}>
                                <Card className="flex h-full flex-col gap-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <CardTitle className="min-w-0 break-words">{activity.title}</CardTitle>
                                        {activity.version !== null && (
                                            <Badge tone="teal">{fmt(t.list.version, { version: String(activity.version) })}</Badge>
                                        )}
                                    </div>
                                    <p className="text-mimi-text text-base font-bold">
                                        {fmt(t.list.words, { count: String(activity.words_count) })} ·{' '}
                                        {fmt(t.list.games, { count: String(activity.games_count) })}
                                    </p>
                                    <p className="text-mimi-text-muted text-sm">{fmt(t.list.updated, { date: formatDate(activity.updated_at) })}</p>
                                    {activity.has_unpublished_changes && (
                                        <Badge tone="star" className="self-start">
                                            {t.list.unpublishedChanges}
                                        </Badge>
                                    )}
                                    <div className="mt-auto flex flex-wrap gap-3 pt-2">
                                        <Button asChild size="sm">
                                            <Link href={route('activities.games', activity.id)}>{t.list.edit}</Link>
                                        </Button>
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={route('activities.preview', activity.id)}>{t.list.preview}</Link>
                                        </Button>
                                    </div>
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}

                {lastPage > 1 && (
                    <nav aria-label={t.list.pagination} className="flex flex-wrap items-center justify-center gap-3">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => visit(tab, page - 1)}>
                            <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
                            {t.list.prev}
                        </Button>
                        <span className="text-mimi-text text-base font-extrabold">
                            {page} / {lastPage}
                        </span>
                        <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => visit(tab, page + 1)}>
                            {t.list.next}
                            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={3} />
                        </Button>
                    </nav>
                )}
            </PageContainer>
        </AppLayout>
    );
}
