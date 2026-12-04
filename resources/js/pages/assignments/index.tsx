import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';

import { Badge, Button, Card, MimiMascot, Modal } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

type Tab = 'all' | 'open' | 'expired' | 'revoked';
type Status = 'open' | 'expired' | 'revoked';

type Row = { id: number; title: string; classroom: string; due_at: string | null; status: Status; played: number; total: number };

type Props = {
    tab: Tab;
    assignments: { data: Row[]; meta: { current_page: number; last_page: number; total: number } };
};

const t = lang.assignments.list;
const TABS: Tab[] = ['all', 'open', 'expired', 'revoked'];

const statusBadge: Record<Status, string> = {
    open: '',
    expired: 'bg-mimi-chip text-mimi-chip-ink',
    revoked: 'bg-mimi-wrong-bg text-mimi-wrong-ink',
};

/**
 * E3. Bài đã giao (canvas E3): tab Tất cả/Đang mở/Hết hạn/Đã thu hồi, bảng có số bé đã chơi, `Kết quả`, `Gửi link`, `Thu hồi`
 * (có hộp xác nhận). Trên điện thoại bảng xếp thành thẻ (cùng các khối, xếp lại cột).
 */
export default function AssignmentsIndex({ tab, assignments }: Props) {
    const [revoking, setRevoking] = useState<Row | null>(null);
    const [busy, setBusy] = useState(false);
    const { current_page: page, last_page: lastPage } = assignments.meta;

    function visit(next: Tab, nextPage?: number) {
        router.get(
            route('assignments.index'),
            { ...(next !== 'all' ? { tab: next } : {}), ...(nextPage && nextPage > 1 ? { page: nextPage } : {}) },
            { preserveScroll: nextPage === undefined },
        );
    }

    function revoke() {
        if (!revoking) return;
        setBusy(true);
        router.post(
            route('assignments.revoke', revoking.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setBusy(false);
                    setRevoking(null);
                },
            },
        );
    }

    return (
        <AppLayout breadcrumbs={[{ title: t.title, href: route('assignments.index') }]}>
            <Head title={t.pageTitle} />
            <PageContainer>
                <PageHeader
                    title={t.title}
                    description={t.description}
                    actions={
                        <Button asChild size="md">
                            <Link href={route('assignments.create')}>
                                <Plus aria-hidden="true" className="size-5" strokeWidth={3} />
                                {t.assignNew}
                            </Link>
                        </Button>
                    }
                />

                <nav aria-label={t.tabsLabel} className="flex flex-wrap gap-2.5">
                    {TABS.map((key) => (
                        <Link
                            key={key}
                            href={route('assignments.index', key === 'all' ? {} : { tab: key })}
                            aria-current={tab === key ? 'page' : undefined}
                            className={cn(
                                'mimi-focus inline-flex min-h-11 items-center rounded-full border-2 px-[18px] text-[15px] font-extrabold',
                                tab === key ? 'bg-mimi-text border-mimi-text text-white' : 'border-mimi-pink-border text-mimi-text bg-white',
                            )}
                        >
                            {t.tabs[key]}
                        </Link>
                    ))}
                </nav>

                {assignments.data.length === 0 ? (
                    <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
                        <MimiMascot mood="idle" size={120} />
                        <p className="text-mimi-text text-xl font-extrabold">{tab === 'all' ? t.emptyAll : t.emptyTab}</p>
                        <p className="text-mimi-text-muted text-base">{t.emptyText}</p>
                        <Button asChild>
                            <Link href={route('assignments.create')}>{t.assignNew}</Link>
                        </Button>
                    </Card>
                ) : (
                    <>
                        {/* Máy tính: bảng như canvas E3. */}
                        <div className="border-mimi-pink-border hidden overflow-x-auto rounded-3xl border-2 bg-white md:block">
                            <table className="w-full min-w-[900px] border-collapse text-base">
                                <thead>
                                    <tr className="text-mimi-text-muted text-sm">
                                        {(['title', 'classroom', 'kind', 'due', 'played', 'link'] as const).map((key) => (
                                            <th key={key} scope="col" className="px-4 py-3.5 text-left font-bold">
                                                {t.columns[key]}
                                            </th>
                                        ))}
                                        <th scope="col" className="px-4 py-3.5">
                                            <span className="sr-only">{t.columns.actions}</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {assignments.data.map((row) => (
                                        <tr key={row.id} className="border-mimi-chip border-t-2">
                                            <td className="px-4 py-3.5 font-bold">{row.title}</td>
                                            <td className="px-4 py-3.5">{row.classroom}</td>
                                            <td className="px-4 py-3.5">{t.kind}</td>
                                            <td className="px-4 py-3.5">{row.due_at ? formatDate(row.due_at) : t.noDue}</td>
                                            <td className="px-4 py-3.5">
                                                {row.played}/{row.total}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <Badge tone="pink" className={statusBadge[row.status]}>
                                                    {t.status[row.status]}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <RowActions row={row} onRevoke={() => setRevoking(row)} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Điện thoại: mỗi bài một thẻ. */}
                        <ul className="flex flex-col gap-4 md:hidden">
                            {assignments.data.map((row) => (
                                <li key={row.id}>
                                    <Card className="flex flex-col gap-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="text-lg leading-tight font-extrabold break-words">{row.title}</p>
                                            <Badge tone="pink" className={statusBadge[row.status]}>
                                                {t.status[row.status]}
                                            </Badge>
                                        </div>
                                        <p className="text-mimi-text-muted text-base">
                                            {row.classroom} · {t.kind}
                                        </p>
                                        <p className="text-base font-bold">
                                            {t.columns.due}: {row.due_at ? formatDate(row.due_at) : t.noDue} · {t.columns.played}: {row.played}/
                                            {row.total}
                                        </p>
                                        <RowActions row={row} onRevoke={() => setRevoking(row)} />
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                {lastPage > 1 && (
                    <nav aria-label={t.pagination} className="flex flex-wrap items-center justify-center gap-3">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => visit(tab, page - 1)}>
                            <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
                            {t.prev}
                        </Button>
                        <span className="text-mimi-text-muted text-sm font-bold">
                            {fmt(t.pageOf, { page: String(page), last: String(lastPage) })}
                        </span>
                        <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => visit(tab, page + 1)}>
                            {t.next}
                            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={3} />
                        </Button>
                    </nav>
                )}
            </PageContainer>

            <Modal
                open={revoking !== null}
                onOpenChange={(open) => !open && setRevoking(null)}
                title={t.revokeTitle}
                description={revoking ? fmt(t.revokeText, { title: revoking.title, classroom: revoking.classroom }) : undefined}
                footer={
                    <>
                        <Button variant="outline" size="md" onClick={() => setRevoking(null)}>
                            {t.revokeCancel}
                        </Button>
                        <Button variant="danger" size="md" onClick={revoke} disabled={busy}>
                            {t.revokeConfirm}
                        </Button>
                    </>
                }
            />
        </AppLayout>
    );
}

/** `Kết quả` (E4, P1.13), `Gửi link` (E2) và `Thu hồi` (hộp xác nhận). Link đã hết hạn/thu hồi không còn gửi hay thu hồi được. */
function RowActions({ row, onRevoke }: { row: Row; onRevoke: () => void }) {
    const link = 'text-mimi-link hover:text-mimi-link-hover mimi-focus inline-flex min-h-11 items-center rounded text-[15px] font-extrabold';

    return (
        <div className="flex flex-wrap items-center gap-x-4">
            <Link href={route('assignments.results', row.id)} className={link}>
                {t.results}
            </Link>
            {row.status === 'open' && (
                <>
                    <Link href={route('assignments.share', row.id)} className={link}>
                        {t.send}
                    </Link>
                    <button
                        type="button"
                        onClick={onRevoke}
                        className="text-mimi-wrong-ink mimi-focus inline-flex min-h-11 cursor-pointer items-center rounded text-[15px] font-extrabold"
                    >
                        {t.revoke}
                    </button>
                </>
            )}
        </div>
    );
}
