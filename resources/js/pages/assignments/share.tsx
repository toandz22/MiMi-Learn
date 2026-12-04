import { Head, Link } from '@inertiajs/react';
import { useRef, useState } from 'react';

import { ActivityStepBar } from '@/components/activities/step-bar';
import { Button } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import BuilderLayout from '@/layouts/builder-layout';
import { copyText, selectContents } from '@/lib/clipboard';
import { cn } from '@/lib/utils';

type Props = {
    assignment: {
        id: number;
        title: string;
        classroom: string;
        link: string;
        due_at: string | null;
        status: 'open' | 'expired' | 'revoked';
        zalo_message: string;
    };
    roster: { id: number; name: string; played: boolean }[];
    played: number;
};

const t = lang.assignments.share;
type CopyState = 'idle' | 'copied' | 'failed';

/**
 * E2. Link giao bài và tin nhắn mẫu cho nhóm Zalo (canvas Share). Nút Sao chép có dự phòng khi trình duyệt chặn clipboard:
 * báo cô bấm giữ và bôi đen sẵn nội dung. Cột phải: bé nào đã chơi (xanh đã chơi, xám chưa; có chữ cho trình đọc màn hình).
 */
export default function AssignmentShare({ assignment, roster, played }: Props) {
    const linkRef = useRef<HTMLDivElement>(null);
    const messageRef = useRef<HTMLDivElement>(null);
    const [linkState, setLinkState] = useState<CopyState>('idle');
    const [messageState, setMessageState] = useState<CopyState>('idle');

    async function copy(text: string, target: HTMLElement | null, set: (state: CopyState) => void) {
        const ok = await copyText(text);
        if (!ok) selectContents(target);
        set(ok ? 'copied' : 'failed');
        if (ok) window.setTimeout(() => set('idle'), 2500);
    }

    return (
        <BuilderLayout>
            <Head title={t.pageTitle} />
            <ActivityStepBar step="preview" activityId={null} title={t.stepTitle} saveStatus="saved" exitHref={route('assignments.create')} />

            <main className="flex flex-wrap items-start gap-7 px-4 py-7 sm:px-10">
                <div className="flex max-w-[540px] min-w-0 flex-[1_1_440px] flex-col gap-5">
                    <section className="shadow-mimi-lift border-mimi-pink-border flex flex-col gap-3.5 rounded-[28px] border-2 bg-white p-6">
                        <h1 className="text-xl font-extrabold">{fmt(t.linkTitle, { classroom: assignment.classroom })}</h1>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div
                                ref={linkRef}
                                role="textbox"
                                aria-readonly="true"
                                aria-label={t.linkLabel}
                                tabIndex={0}
                                className="mimi-focus border-mimi-field-border bg-mimi-page text-mimi-gray-700 shadow-mimi-linkbox flex h-[52px] min-w-0 flex-[1_1_240px] items-center overflow-x-auto rounded-[18px] border-2 px-3.5 text-base font-bold whitespace-nowrap select-all [scrollbar-width:none]"
                            >
                                {assignment.link}
                            </div>
                            <Button
                                size="md"
                                className={cn(linkState === 'copied' && 'bg-mimi-link text-white')}
                                onClick={() => void copy(assignment.link, linkRef.current, setLinkState)}
                            >
                                {linkState === 'copied' ? t.copied : t.copy}
                            </Button>
                        </div>
                        <p role="status" className={cn('text-sm font-bold', linkState === 'failed' ? 'text-mimi-wrong-ink' : 'sr-only')}>
                            {linkState === 'failed' ? t.copyFailed : linkState === 'copied' ? t.copied : ''}
                        </p>

                        {assignment.status !== 'open' && (
                            <p role="alert" className="bg-mimi-wrong-bg text-mimi-wrong-ink rounded-2xl px-4 py-2.5 text-base font-bold">
                                {assignment.status === 'revoked' ? t.statusRevoked : t.statusExpired}
                            </p>
                        )}
                        <p className="text-mimi-text-muted text-sm leading-normal">{t.expiryNote}</p>
                        {/* Xem đúng trang phụ huynh mở link; tab mới để cô không rời trang này. */}
                        <a
                            href={assignment.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-mimi-link hover:text-mimi-link-hover mimi-focus self-start rounded text-base font-extrabold"
                        >
                            {t.preview}
                        </a>
                    </section>

                    <section className="shadow-mimi-lift border-mimi-pink-border flex flex-col gap-3.5 rounded-[28px] border-2 bg-white p-6">
                        <h2 className="text-xl font-extrabold">{t.messageTitle}</h2>
                        <div
                            ref={messageRef}
                            role="textbox"
                            aria-readonly="true"
                            aria-multiline="true"
                            aria-label={t.messageLabel}
                            tabIndex={0}
                            className="bg-mimi-zalo-bg shadow-mimi-zalo mimi-focus rounded-[22px] px-5 py-[18px] text-[17px] leading-[1.55] break-words whitespace-pre-line"
                        >
                            {assignment.zalo_message}
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                size="md"
                                variant="outline"
                                onClick={() => void copy(assignment.zalo_message, messageRef.current, setMessageState)}
                            >
                                {messageState === 'copied' ? t.messageCopied : t.copyMessage}
                            </Button>
                            {messageState === 'failed' && (
                                <p role="status" className="text-mimi-wrong-ink text-sm font-bold">
                                    {t.copyFailed}
                                </p>
                            )}
                        </div>
                        <p className="text-mimi-text-muted text-sm leading-normal">{t.messageNote}</p>
                    </section>
                </div>

                <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
                    <section className="shadow-mimi-lift border-mimi-pink-border rounded-[28px] border-2 bg-white p-6">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-xl font-extrabold">{t.whoPlayed}</h2>
                            <span className="text-mimi-text-muted text-[15px] font-extrabold">
                                {fmt(t.playedCount, { played: String(played), total: String(roster.length) })}
                            </span>
                        </div>
                        {roster.length === 0 ? (
                            <p className="text-mimi-text-muted mt-4 text-base">{t.noStudents}</p>
                        ) : (
                            <ul className="mt-4 flex flex-wrap gap-2.5">
                                {roster.map((student) => (
                                    <li
                                        key={student.id}
                                        className={cn(
                                            'inline-flex items-center rounded-full px-3 py-[5px] text-base font-extrabold whitespace-nowrap',
                                            student.played
                                                ? 'bg-mimi-teal-50 text-mimi-teal-ink shadow-mimi-pill-teal'
                                                : 'bg-mimi-chip text-mimi-chip-ink shadow-mimi-pill-chip',
                                        )}
                                    >
                                        {student.name}
                                        <span className="sr-only"> ({student.played ? t.playedMark : t.notPlayedMark})</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="text-mimi-text-muted mt-3.5 flex flex-wrap gap-3.5 text-sm font-bold">
                            <span>{t.legend.played}</span>
                            <span>{t.legend.notPlayed}</span>
                        </p>
                    </section>

                    <div className="flex flex-wrap gap-3">
                        <Button asChild size="md">
                            <Link href={route('assignments.results', assignment.id)}>{t.results}</Link>
                        </Button>
                        <Button asChild size="md" variant="outline">
                            <Link href={route('assignments.index')}>{t.backToList}</Link>
                        </Button>
                    </div>
                </div>
            </main>
        </BuilderLayout>
    );
}
