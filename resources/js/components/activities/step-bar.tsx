import { Link, router } from '@inertiajs/react';
import { Check, CircleAlert, Loader2 } from 'lucide-react';

import { lang } from '@/lang';
import { type SaveStatus } from '@/lib/autosave';
import { cn } from '@/lib/utils';

import { ArrowLeftIcon } from './icons';

const t = lang.activities.steps;

export type ActivityStep = 'content' | 'output' | 'preview';

const ORDER = ['content', 'edit', 'output', 'preview'] as const;

type Props = {
    /** Bước đang mở. "2. Chỉnh sửa" (D5) chưa có ở Phase 1 nên không bấm được. */
    step: ActivityStep;
    /** Chưa có bài (đang ở D1) thì các bước sau chưa mở được. */
    activityId: number | null;
    title: string;
    /** Truyền vào thì tên bài sửa được ngay trên thanh (D6); trông như chữ thường, chạm vào là sửa. */
    onTitleChange?: (title: string) => void;
    saveStatus?: SaveStatus;
    /** Gửi nốt phần đang chờ lưu trước khi chuyển bước (D6). */
    beforeLeave?: () => Promise<unknown>;
    /** Đích của `← Thoát`. Mặc định Bài của tôi; E1 về D7, E2 về E1 (canvas). */
    exitHref?: string;
};

/**
 * Thanh bước của D1–D8, vẽ theo canvas: `← Thoát` + tên bài | `1. Nội dung` `2. Chỉnh sửa` `3. Đầu ra` `4. Xem thử và giao` | `Đã lưu nháp`.
 * Viên bước: đang ở = hồng đặc, đã qua = hồng nhạt, chưa tới = xám nhạt.
 */
export function ActivityStepBar({ step, activityId, title, onTitleChange, saveStatus = 'idle', beforeLeave, exitHref }: Props) {
    const items: { key: (typeof ORDER)[number]; label: string; href: string | null }[] = [
        {
            key: 'content',
            label: t.content,
            href: activityId ? route('activities.pick-words', { activity: activityId }) : route('activities.pick-words'),
        },
        { key: 'edit', label: t.edit, href: null },
        { key: 'output', label: t.output, href: activityId ? route('activities.games', activityId) : null },
        { key: 'preview', label: t.preview, href: activityId ? route('activities.preview', activityId) : null },
    ];
    const currentIndex = ORDER.indexOf(step);

    async function go(href: string) {
        if (beforeLeave) await beforeLeave();
        router.visit(href);
    }

    return (
        <header className="border-mimi-pink-border flex flex-wrap items-center justify-between gap-4 border-b-2 bg-white px-4 py-4 sm:px-10">
            <div className="flex min-w-0 items-center gap-3.5">
                <Link
                    href={exitHref ?? route('activities.index')}
                    className="text-mimi-link hover:text-mimi-link-hover mimi-focus inline-flex min-h-11 items-center gap-1.5 text-base font-extrabold"
                >
                    <ArrowLeftIcon size={18} />
                    {t.exit}
                </Link>
                {onTitleChange ? (
                    <input
                        aria-label={t.titleLabel}
                        value={title}
                        maxLength={200}
                        placeholder={t.untitled}
                        onChange={(event) => onTitleChange(event.target.value)}
                        className="text-mimi-text hover:border-mimi-pink-border focus:border-mimi-pink mimi-focus placeholder:text-mimi-text-muted w-full min-w-0 rounded-lg border-2 border-transparent bg-transparent px-1 text-xl font-extrabold sm:w-72"
                    />
                ) : (
                    <span className="text-mimi-text truncate text-xl font-extrabold">{title || t.untitled}</span>
                )}
            </div>

            <nav aria-label={t.label}>
                <ol className="flex flex-wrap gap-2">
                    {items.map((item, index) => {
                        const state = index === currentIndex ? 'current' : index < currentIndex ? 'done' : 'todo';
                        const pill = cn(
                            'rounded-mimi-pill inline-block px-3.5 py-1.5 text-sm font-extrabold',
                            state === 'current' && 'bg-mimi-pink text-mimi-ink shadow-mimi-pill-pink',
                            state === 'done' && 'bg-mimi-pink-50 text-mimi-link shadow-mimi-pill-soft',
                            state === 'todo' && 'bg-mimi-chip text-mimi-chip-ink shadow-mimi-pill-chip',
                        );

                        if (item.href === null || state === 'current') {
                            return (
                                <li key={item.key}>
                                    <span
                                        aria-current={state === 'current' ? 'step' : undefined}
                                        aria-disabled={item.href === null ? true : undefined}
                                        className={pill}
                                    >
                                        {item.label}
                                        {/* Canvas không ghi "Sắp có"; chỉ báo cho trình đọc màn hình vì bước này chưa mở được. */}
                                        {item.key === 'edit' && <span className="sr-only"> ({t.soon})</span>}
                                    </span>
                                </li>
                            );
                        }

                        return (
                            <li key={item.key}>
                                <a
                                    href={item.href}
                                    onClick={(event) => {
                                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                                        event.preventDefault();
                                        void go(item.href as string);
                                    }}
                                    className={cn(pill, 'mimi-focus hover:brightness-95')}
                                >
                                    {item.label}
                                </a>
                            </li>
                        );
                    })}
                </ol>
            </nav>

            <SaveIndicator status={saveStatus} />
        </header>
    );
}

/** "Đã lưu nháp" / "Đang lưu…" / lỗi. Có chữ kèm biểu tượng, không chỉ dựa vào màu. */
function SaveIndicator({ status }: { status: SaveStatus }) {
    if (status === 'idle') return <span className="hidden lg:block lg:w-28" aria-hidden="true" />;

    return (
        <p
            role="status"
            data-status={status}
            className={cn('inline-flex items-center gap-2 text-sm font-bold', status === 'error' ? 'text-mimi-wrong-ink' : 'text-mimi-text-muted')}
        >
            {status === 'saving' && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            {status === 'saved' && <Check aria-hidden="true" className="text-mimi-teal-ink size-4" strokeWidth={3} />}
            {status === 'error' && <CircleAlert aria-hidden="true" className="size-4" />}
            {status === 'saving' ? t.saving : status === 'saved' ? t.saved : t.error}
        </p>
    );
}
