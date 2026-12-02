import { CircleAlert } from 'lucide-react';

import { Badge, Card, CardTitle } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import { MAX_NAME_LENGTH, MAX_STUDENTS_PER_CLASS, type Roster } from '@/lib/roster';
import { Avatar } from './avatar-letter';

/** Cột phải của B4: "Xem trước danh sách", cập nhật khi cô gõ. */
export function RosterPreview({ roster }: { roster: Roster }) {
    const t = lang.teacher.classes;
    const count = roster.valid.length;

    return (
        <Card tone="pink" className="min-w-0 lg:sticky lg:top-6" aria-live="polite">
            <CardTitle>{t.previewTitle}</CardTitle>
            <p className="text-mimi-text-muted mt-1 text-base" data-testid="preview-count">
                {fmt(t.previewCount, { count: String(count) })}
            </p>

            {roster.remaining < 0 && (
                <p role="alert" className="text-mimi-wrong-ink mt-3 flex items-start gap-2 text-sm font-bold">
                    <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    {fmt(t.previewTooMany, { max: String(MAX_STUDENTS_PER_CLASS) })}
                </p>
            )}

            {roster.rows.length === 0 ? (
                <p className="text-mimi-text-muted mt-4 text-base">{t.previewEmpty}</p>
            ) : (
                <ul className="mt-4 flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1">
                    {roster.rows.map((row) => (
                        <li
                            key={row.line}
                            className="rounded-mimi-field border-mimi-pink-border flex items-center gap-3 border-2 bg-white px-3 py-2"
                            data-problem={row.problem ?? undefined}
                        >
                            <Avatar name={row.name} />
                            <div className="min-w-0 flex-1">
                                <p className="text-mimi-text truncate text-base font-bold">{row.display}</p>
                                {row.problem && (
                                    <p className="text-mimi-wrong-ink flex items-center gap-1 text-sm font-bold">
                                        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
                                        {fmt(t.previewProblem[row.problem], { max: String(MAX_NAME_LENGTH) })}
                                    </p>
                                )}
                                {row.duplicate && <p className="text-mimi-text-muted text-sm">{t.previewDuplicate}</p>}
                            </div>
                            {row.code && <Badge tone="neutral">{row.code}</Badge>}
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
