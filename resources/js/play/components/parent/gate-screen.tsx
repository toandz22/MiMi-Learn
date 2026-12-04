import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type AnswerSync } from '../../lib/answer-sync';
import { fetchResults } from '../../lib/parent-api';
import { formatDuration, type GateChallenge, makeGate } from '../../lib/parent-gate';
import { type ParentResults, type PlayPayload } from '../../types';
import { ParentFrame } from './parent-frame';

type ResultsState = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; results: ParentResults };

/** Chờ giữa các lần hỏi kết quả khi máy bé còn đang gửi (202): 0,8s → 8s (tổng ≈ 40s), rồi mới báo lỗi nhẹ. */
const POLL_DELAYS_MS = [0, 800, 1500, 2500, 4000, 6000, 8000, 8000, 8000];

/**
 * F9. Cổng phụ huynh và kết quả của con (canvas F9, F9L). Chặn bé bấm nhầm: bố mẹ trả lời một phép cộng NGẪU NHIÊN mỗi lần;
 * sai thì báo nhẹ. Qua cổng mới hỏi máy chủ kết quả của đúng lượt chơi này (khóa lượt chơi ngẫu nhiên, không có tên bé trong URL).
 * Chỉ vào được khi cô bật "Cho phụ huynh xem kết quả" (khung quyết định). Điện thoại một cột; laptop hai thẻ cạnh nhau.
 */
export function GateScreen({
    payload,
    attemptKey,
    sync,
    onOtherKid,
    onReplay,
}: {
    payload: PlayPayload;
    attemptKey: string;
    sync: AnswerSync | null;
    onOtherKid: () => void;
    onReplay: (() => void) | null;
}) {
    const [gate, setGate] = useState<GateChallenge>(() => makeGate());
    const [wrong, setWrong] = useState(false);
    const [open, setOpen] = useState(false);

    function answer(value: number) {
        if (value === gate.answer) {
            setOpen(true);
            setWrong(false);
        } else {
            setWrong(true);
            // Đổi phép tính để bé không dò từng nút; phụ huynh thử lại với phép mới.
            setGate(makeGate());
        }
    }

    return (
        <ParentFrame badge="always">
            {open ? (
                <ResultsView payload={payload} attemptKey={attemptKey} sync={sync} onOtherKid={onOtherKid} onReplay={onReplay} />
            ) : (
                <GateCard gate={gate} wrong={wrong} onAnswer={answer} />
            )}
        </ParentFrame>
    );
}

function GateCard({ gate, wrong, onAnswer }: { gate: GateChallenge; wrong: boolean; onAnswer: (value: number) => void }) {
    const text = lang.play.gate;

    return (
        <div className="flex flex-1 flex-col justify-center gap-[18px] lg:items-center">
            <section
                data-testid="parent-gate"
                className="border-mimi-pink-border shadow-mimi-lift flex w-full flex-col gap-3.5 rounded-[28px] border-2 bg-white p-6 text-center lg:w-[620px] lg:gap-4 lg:rounded-[32px] lg:p-9"
            >
                <h1 className="text-[22px] font-extrabold lg:text-[30px]">{text.title}</h1>
                <p className="text-mimi-text-muted text-base lg:text-[19px]">{text.hint}</p>
                <p className="my-1.5 text-5xl font-extrabold lg:my-2 lg:text-[68px]" data-testid="gate-question">
                    {fmt(text.question, { a: String(gate.a), b: String(gate.b) })}
                </p>
                <div role="group" aria-label={text.optionsLabel} className="flex gap-2.5 lg:gap-4">
                    {gate.options.map((value) => (
                        <button
                            key={`${gate.a}+${gate.b}:${value}`}
                            type="button"
                            onClick={() => onAnswer(value)}
                            className="mimi-focus border-mimi-field-border text-mimi-text shadow-mimi-linkbox min-h-16 flex-1 cursor-pointer rounded-[22px] border-[3px] bg-white text-[26px] font-extrabold transition-transform active:translate-y-1 active:shadow-none lg:min-h-20 lg:rounded-[26px] lg:text-[34px]"
                        >
                            {value}
                        </button>
                    ))}
                </div>
                {wrong && (
                    <p role="alert" className="text-mimi-wrong-ink text-base font-extrabold lg:text-[19px]">
                        {text.wrong}
                    </p>
                )}
            </section>
        </div>
    );
}

function ResultsView({
    payload,
    attemptKey,
    sync,
    onOtherKid,
    onReplay,
}: {
    payload: PlayPayload;
    attemptKey: string;
    sync: AnswerSync | null;
    onOtherKid: () => void;
    onReplay: (() => void) | null;
}) {
    const text = lang.play.results;
    const endpoint = payload.parent?.resultsEndpoint ?? null;
    const [state, setState] = useState<ResultsState>({ status: 'loading' });
    const [attempt, setAttempt] = useState(0);
    const [waiting, setWaiting] = useState(false);

    // `current()` báo lần tải này còn hiệu lực không: tải cũ (StrictMode, bấm Thử lại, rời màn) dừng, không ghi đè kết quả mới.
    const load = useCallback(async (current: () => boolean) => {
        if (!endpoint) return setState({ status: 'failed' });
        setState({ status: 'loading' });
        sync?.flush(); // máy bé còn kết quả chưa gửi thì gửi ngay
        for (const delay of POLL_DELAYS_MS) {
            if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
            if (!current()) return;
            const outcome = await fetchResults(endpoint, attemptKey);
            if (!current()) return;
            if (outcome.status === 'ok') {
                setWaiting(false);
                return setState({ status: 'ready', results: outcome.results });
            }
            if (outcome.status === 'pending') setWaiting(true);
            sync?.flush();
        }
        setWaiting(false);
        setState({ status: 'failed' });
    }, [endpoint, attemptKey, sync]);

    useEffect(() => {
        let cancelled = false;
        void load(() => !cancelled);

        return () => {
            cancelled = true;
        };
        // Tải lại khi bấm "Thử lại".
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attempt]);

    const name = payload.student?.name ?? '';
    const results = state.status === 'ready' ? state.results : null;

    const scoreCard = (
        <section className="border-mimi-pink-border shadow-mimi-lift order-1 rounded-[26px] border-2 bg-white p-5 lg:rounded-[30px] lg:p-[26px]">
            <p className="text-mimi-text-muted text-[15px] font-bold lg:text-lg">{fmt(text.who, { name, title: payload.title })}</p>
            {results ? (
                results.total > 0 ? (
                    <p className="mt-1.5 flex items-baseline gap-2 lg:mt-2 lg:gap-3" data-testid="result-score">
                        <span className="text-5xl leading-none font-extrabold lg:text-[76px]">
                            {fmt(text.score, { score: String(results.score), total: String(results.total) })}
                        </span>
                        <span className="text-mimi-text-muted text-[17px] font-bold lg:text-[22px]">
                            {fmt(text.scoreLabel, { time: formatDuration(results.durationSec) })}
                        </span>
                    </p>
                ) : (
                    <p className="text-mimi-text-muted mt-2 text-base font-semibold lg:text-xl" data-testid="result-ungraded">
                        {text.ungraded}
                    </p>
                )
            ) : state.status === 'failed' ? (
                <div role="alert" className="mt-2 flex flex-col items-start gap-3">
                    <p className="text-mimi-wrong-ink text-base font-bold lg:text-lg">{text.failed}</p>
                    <Button size="md" variant="outline" onClick={() => setAttempt((n) => n + 1)}>
                        {text.retry}
                    </Button>
                </div>
            ) : (
                <p role="status" className="text-mimi-text-muted mt-2 text-base font-semibold lg:text-lg">
                    {waiting ? text.pending : text.loading}
                </p>
            )}
        </section>
    );

    const reviewCard = results && (
        <section className="border-mimi-pink-border shadow-mimi-lift order-2 flex flex-col gap-2.5 rounded-[26px] border-2 bg-white p-5 lg:gap-3.5 lg:rounded-[30px] lg:p-[26px]">
            <h2 className="text-[17px] font-extrabold lg:text-[21px]">{text.review}</h2>
            {results.review.length > 0 ? (
                <ul className="flex flex-col gap-2.5 lg:gap-3.5" data-testid="review-list">
                    {results.review.map((word) => (
                        <li key={word.wordId} className="flex items-center gap-2.5 lg:gap-4">
                            {word.imageUrl ? (
                                <img src={word.imageUrl} alt="" className="size-14 flex-none rounded-2xl object-cover lg:size-[84px]" />
                            ) : (
                                <span aria-hidden="true" className="bg-mimi-pink-50 size-14 flex-none rounded-2xl lg:size-[84px]" />
                            )}
                            <div className="min-w-0">
                                <p className="truncate text-xl font-extrabold lg:text-[28px]">{word.headword}</p>
                                <p className="text-mimi-text-muted text-[15px] lg:text-lg">
                                    {[word.ipa, word.meaningVi].filter(Boolean).join(' · ')}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-mimi-text-muted text-base lg:text-lg" data-testid="review-none">
                    {results.total > 0 ? text.reviewNone : text.ungraded}
                </p>
            )}
        </section>
    );

    return (
        <div className="flex flex-1 flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-center lg:gap-8" data-testid="parent-results">
            <div className="contents lg:flex lg:w-[560px] lg:flex-col lg:gap-[22px]">
                {scoreCard}
                <p className="text-mimi-text-muted order-3 text-center text-sm leading-normal lg:text-left lg:text-base">{text.note}</p>
            </div>
            <div className="contents lg:flex lg:w-[560px] lg:flex-col lg:gap-[22px]">
                {reviewCard}
                <div className={cn('order-4 mt-auto flex flex-col gap-2.5 lg:mt-0 lg:flex-row lg:gap-3.5')}>
                    <Button onClick={onOtherKid} fullWidth className="text-[19px] lg:min-h-[68px] lg:flex-1 lg:text-[21px]">
                        {text.otherKid}
                    </Button>
                    {onReplay && (
                        <Button variant="outline" size="md" onClick={onReplay} fullWidth className="lg:min-h-[68px] lg:flex-1 lg:text-[21px]">
                            {text.replay}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
