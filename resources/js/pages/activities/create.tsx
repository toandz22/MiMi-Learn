import { Head, Link } from '@inertiajs/react';
import { type ReactNode } from 'react';

import { BookIcon, GridIcon, SparklesIcon } from '@/components/activities/icons';
import { ActivityStepBar } from '@/components/activities/step-bar';
import { useWordSelection } from '@/hooks/use-word-selection';
import { fmt, lang } from '@/lang';
import BuilderLayout from '@/layouts/builder-layout';
import { cn } from '@/lib/utils';

const t = lang.activities.d1;

const CARD =
    'border-mimi-pink-border text-mimi-text rounded-mimi-modal shadow-mimi-lift flex max-w-[380px] min-w-0 flex-[1_1_300px] flex-col gap-3 border-[3px] bg-white p-7 no-underline';

/**
 * D1. Chọn cách tạo bài. Ba thẻ theo thứ tự canvas: Nhờ AI soạn, Lấy từ thư viện, Tự chọn từ.
 * Chỉ "Tự chọn từ" dùng được ở Phase 1; hai thẻ kia giữ nguyên hình nhưng báo "Sắp có" và không dẫn đi đâu.
 */
export default function ActivityCreate() {
    const { selected } = useWordSelection();

    return (
        <BuilderLayout>
            <Head title={t.title} />
            <ActivityStepBar step="content" activityId={null} title={lang.activities.create} />

            <main className="px-4 py-7 sm:px-10">
                <h1 className="text-mimi-text text-[32px] leading-tight font-extrabold">{t.title}</h1>
                <p className="text-mimi-text-muted mt-1.5 text-[17px]">{t.subtitle}</p>

                {selected.length > 0 && (
                    <p className="bg-mimi-teal-50 text-mimi-text rounded-mimi-field mt-4 max-w-2xl px-4 py-3 text-base font-bold" role="status">
                        {fmt(t.selected, { count: String(selected.length) })}
                    </p>
                )}

                <ul className="mt-5 flex flex-wrap gap-6">
                    <li className="contents">
                        <SoonCard tile="bg-mimi-teal shadow-mimi-btn-teal" icon={<SparklesIcon size={30} />} copy={t.ai} />
                    </li>
                    <li className="contents">
                        <SoonCard tile="bg-mimi-pink-50 shadow-mimi-btn-soft" icon={<GridIcon size={30} />} copy={t.library} />
                    </li>
                    <li className="contents">
                        <Link href={route('activities.pick-words')} className={cn(CARD, 'mimi-focus transition-transform hover:-translate-y-0.5')}>
                            <CardIcon tile="bg-mimi-wrong-bg shadow-mimi-btn-soft">
                                <BookIcon size={30} />
                            </CardIcon>
                            <span className="text-2xl font-extrabold">{t.manual.title}</span>
                            <span className="text-mimi-text-muted text-base leading-normal">{t.manual.text}</span>
                            <span className="text-mimi-link mt-auto text-[15px] font-bold">{t.manual.hint}</span>
                        </Link>
                    </li>
                </ul>
            </main>
        </BuilderLayout>
    );
}

function CardIcon({ tile, children }: { tile: string; children: ReactNode }) {
    return <span className={cn('text-mimi-text flex size-14 items-center justify-center rounded-[20px]', tile)}>{children}</span>;
}

/** Thẻ chưa có tính năng (AI ở Phase 4, Thư viện ở Phase 3): đúng hình thẻ canvas, nhãn "Sắp có" thay cho "Gợi ý", không bấm được. */
function SoonCard({ icon, tile, copy }: { icon: ReactNode; tile: string; copy: { title: string; text: string; hint: string } }) {
    return (
        <div className={cn(CARD, 'opacity-80')} aria-disabled="true">
            <CardIcon tile={tile}>{icon}</CardIcon>
            <span className="bg-mimi-pink-50 text-mimi-link-hover shadow-mimi-pill-soft inline-flex w-fit items-center rounded-full px-3 py-[5px] text-sm font-extrabold whitespace-nowrap">
                {t.soon}
            </span>
            <span className="text-2xl font-extrabold">{copy.title}</span>
            <span className="text-mimi-text-muted text-base leading-normal">{copy.text}</span>
            <span className="text-mimi-link mt-auto text-[15px] font-bold">{copy.hint}</span>
        </div>
    );
}
