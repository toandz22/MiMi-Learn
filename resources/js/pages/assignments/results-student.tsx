import { Head, Link } from '@inertiajs/react';

import { ResultStat } from '@/components/assignments/result-stat';
import { Badge } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

type Props = {
    assignment: { id: number; title: string; classroom: string };
    student: { id: number; name: string };
    attempts: { id: number; number: number; score: number | null; total: number | null; finishedAt: string | null }[];
    current: {
        id: number;
        number: number;
        score: number | null;
        total: number | null;
        durationSec: number | null;
        playMode: 'parent_link';
        answers: {
            key: string;
            wordId: number;
            headword: string;
            imageUrl: string | null;
            game: string;
            chosen: string;
            correct: boolean;
            correctAnswer: string;
        }[];
    };
};

const t = lang.assignments.results.student;
const gameNames: Record<string, string> = lang.activities.d6.games.names;

/**
 * E5. Từng câu của một bé (canvas E5): "Bé chọn: bird" + nhãn Đúng / "Sai, đáp án là fish". Bé chơi lại thì chọn lượt ở trên.
 * Đáp án đúng chỉ hiện ở trang của cô; ghi chú cuối trang nhắc điều đó.
 */
export default function AssignmentResultsStudent({ assignment, student, attempts, current }: Props) {
    const back = route('assignments.results', assignment.id);

    return (
        <AppLayout breadcrumbs={[{ title: lang.assignments.list.title, href: route('assignments.index') }]}>
            <Head title={t.pageTitle} />
            <PageContainer>
                <PageHeader
                    title={fmt(t.title, { name: student.name, number: String(current.number) })}
                    description={fmt(t.subtitle, { classroom: assignment.classroom, activity: assignment.title })}
                    actions={
                        <Link
                            href={back}
                            className="text-mimi-link hover:text-mimi-link-hover mimi-focus inline-flex min-h-11 items-center rounded text-base font-extrabold"
                        >
                            {t.back}
                        </Link>
                    }
                />

                {attempts.length > 1 && (
                    <nav aria-label={t.attemptsLabel} className="flex flex-wrap gap-2.5">
                        {attempts.map((attempt) => (
                            <Link
                                key={attempt.id}
                                href={route('assignments.results.student', [assignment.id, student.id, { attempt: attempt.id }])}
                                aria-current={attempt.id === current.id ? 'page' : undefined}
                                className={cn(
                                    'mimi-focus inline-flex min-h-11 items-center rounded-full border-2 px-[18px] text-[15px] font-extrabold',
                                    attempt.id === current.id
                                        ? 'bg-mimi-text border-mimi-text text-white'
                                        : 'border-mimi-pink-border text-mimi-text bg-white',
                                )}
                            >
                                {fmt(t.attempt, { number: String(attempt.number) })}
                                {attempt.score !== null && attempt.total !== null && ` · ${attempt.score}/${attempt.total}`}
                            </Link>
                        ))}
                    </nav>
                )}

                <section className="flex flex-wrap gap-4">
                    <ResultStat label={t.score} className="flex-[1_1_160px]">
                        {current.score ?? 0}/{current.total ?? 0}
                    </ResultStat>
                    <ResultStat label={t.duration} className="flex-[1_1_160px]">
                        {formatDuration(current.durationSec ?? 0)}
                    </ResultStat>
                    <div className="shadow-mimi-lift border-mimi-pink-border flex-[1_1_160px] rounded-3xl border-2 bg-white p-[18px]">
                        <div className="text-mimi-text-muted text-[15px] font-bold">{t.playedWith}</div>
                        <div className="mt-2 text-xl font-extrabold">{t.playMode[current.playMode]}</div>
                    </div>
                </section>

                <ul aria-label={t.answersLabel} className="flex max-w-[760px] flex-col gap-2.5">
                    {current.answers.map((answer) => (
                        <li
                            key={answer.key}
                            className={cn(
                                'shadow-mimi-lift border-mimi-pink-border flex flex-wrap items-center gap-4 rounded-3xl border-2 p-3.5',
                                answer.correct ? 'bg-white' : 'bg-[#FFF6F4]',
                            )}
                        >
                            <WordPicture src={answer.imageUrl} word={answer.headword} />
                            <div className="min-w-0 flex-[1_1_180px]">
                                <div className="text-xl font-extrabold break-words">{answer.headword}</div>
                                <div className="text-mimi-text-muted text-[15px]">
                                    {gameNames[answer.game] ?? answer.game} · {fmt(t.chose, { choice: answer.chosen })}
                                </div>
                            </div>
                            <Badge tone={answer.correct ? 'pink' : 'wrong'} className="shadow-mimi-pill-soft">
                                {answer.correct ? t.correct : fmt(t.wrong, { answer: answer.correctAnswer })}
                            </Badge>
                        </li>
                    ))}
                </ul>

                <p className="text-mimi-text-muted max-w-[760px] text-sm leading-normal">{t.note}</p>
            </PageContainer>
        </AppLayout>
    );
}

/** Hình của từ (56px). Từ chưa có hình: ô chữ cái đầu để hàng không lệch. */
function WordPicture({ src, word }: { src: string | null; word: string }) {
    return src ? (
        <img src={src} alt="" width={56} height={56} loading="lazy" className="size-14 shrink-0 rounded-2xl object-cover" />
    ) : (
        <span
            aria-hidden="true"
            className="bg-mimi-pink-50 text-mimi-link inline-grid size-14 shrink-0 place-items-center rounded-2xl text-2xl font-extrabold"
        >
            {[...word][0]?.toUpperCase()}
        </span>
    );
}
