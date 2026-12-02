import { Suspense, useCallback, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { lang } from '@/lang';
import { getGame } from '../games/registry';
import { type GameContext } from '../games/types';
import { useSyncStatus } from '../hooks/use-sync-status';
import { type AnswerSync, type AttemptBody } from '../lib/answer-sync';
import { isCorrectChoice } from '../lib/proof';
import { emptySession, isFinished, recordResult } from '../lib/session';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload, type QuestionResult } from '../types';
import { Confetti } from './confetti';
import { MimiCoach } from './mimi-coach';
import { PlayFrame } from './play-frame';
import { PlayHeader } from './play-header';
import { usePlayRuntime } from './play-runtime';

export type PlayingScreenProps = {
    payload: PlayPayload;
    settings: PlaySettings;
    onSettingsChange: (settings: PlaySettings) => void;
    /** Khóa lượt chơi, mới cho mỗi lần chơi (chơi lại thì đổi khóa). */
    attemptKey: string;
    startedAtMs: number;
    /** null khi xem thử hoặc chưa chọn bé: không ghi attempt. */
    sync: AnswerSync | null;
    onFinished: (stars: number) => void;
};

/**
 * F4 và khung chạy: lần lượt từng câu. Trò chỉ hiện một câu và gọi `ctx.finish(choices)`; ở đây lo phần còn lại:
 * thanh tiến độ, sao, Mimi, confetti, nút Tiếp/Xong, ghi attempt (có hàng đợi gửi lại khi mất mạng).
 */
export function PlayingScreen({ payload, settings, onSettingsChange, attemptKey, startedAtMs, sync, onFinished }: PlayingScreenProps) {
    const total = payload.questions.length;
    const [index, setIndex] = useState(0);
    const [session, setSession] = useState(emptySession);
    const [answered, setAnswered] = useState(false);
    const runtime = usePlayRuntime(payload.voice, settings, onSettingsChange, { mood: 'idle', tone: 'default', text: lang.play.n1.mimiStart });
    const { say, speak, sound, celebrate } = runtime;
    const syncStatus = useSyncStatus(sync);

    const question = payload.questions[index];
    const sessionRef = useRef(session);
    sessionRef.current = session;
    const answeredRef = useRef(false);

    const record = useCallback(
        (result: QuestionResult) => {
            const next = recordResult(sessionRef.current, result);
            sessionRef.current = next;
            setSession(next);

            if (sync && payload.student && payload.attemptEndpoint && payload.mode === 'play') {
                const body: AttemptBody = {
                    student_id: payload.student.id,
                    finished: isFinished(next, total),
                    duration_sec: Math.max(0, Math.round((Date.now() - startedAtMs) / 1000)),
                    answers: next.results.map((r) => ({ game: r.game, word_id: r.wordId, choices: r.choices })),
                };
                sync.save(attemptKey, payload.attemptEndpoint, body);
            }
        },
        [sync, payload.student, payload.attemptEndpoint, payload.mode, total, startedAtMs, attemptKey],
    );

    // Một ctx cho mỗi câu; `finish` chỉ nhận lần gọi đầu (chống bấm đúp).
    const ctx = useMemo<GameContext | null>(() => {
        if (!question) return null;

        return {
            question,
            fx: settings.fx,
            check: (optionId) => isCorrectChoice(question, optionId),
            speak: (text, options) => speak(text, options),
            sound,
            say,
            celebrate,
            finish: (choices) => {
                if (answeredRef.current) return;
                answeredRef.current = true;
                record({ questionId: question.id, game: question.game, wordId: question.wordId, choices });
                setAnswered(true);
            },
        };
        // `settings.fx` đổi giữa câu không được làm trò mất trạng thái: chỉ dựng lại khi sang câu khác.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [question?.id]);

    const Game = question ? getGame(question.game) : null;
    const isLast = index >= total - 1;

    function next() {
        if (isLast) {
            onFinished(sessionRef.current.stars);

            return;
        }
        answeredRef.current = false;
        setIndex(index + 1);
        setAnswered(false);
    }

    return (
        <>
            <PlayFrame
                header={
                    <PlayHeader
                        studentName={payload.student?.name ?? null}
                        stars={session.stars}
                        settings={runtime.settings}
                        onSettingsChange={runtime.changeSettings}
                        progress={{ total, done: session.results.length }}
                    />
                }
                aside={<MimiCoach coach={runtime.coach} animated={runtime.settings.fx} />}
                notice={
                    <>
                        {payload.mode === 'preview' && (
                            <p className="bg-mimi-star text-mimi-ink self-center rounded-full px-4 py-1 text-sm font-extrabold">
                                {lang.play.previewBanner}
                            </p>
                        )}
                        <SpeechNotice message={runtime.speechNotice} />
                        {/* Mất mạng: báo nhẹ, bé cứ chơi tiếp; kết quả giữ trong máy và gửi bù khi có mạng. */}
                        <SpeechNotice
                            message={
                                syncStatus === 'waiting' ? lang.play.network.waiting : syncStatus === 'rejected' ? lang.play.network.rejected : null
                            }
                        />
                    </>
                }
            >
                <div key={question?.id} className="animate-mimi-enter flex flex-col gap-6">
                    <Suspense fallback={<p className="text-mimi-text-muted text-center font-semibold">{lang.play.ready.loading}</p>}>
                        {Game && ctx && <Game ctx={ctx} />}
                    </Suspense>
                    {/* Dính đáy màn: bé không phải cuộn xuống mới thấy nút Tiếp (điện thoại thấp). */}
                    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 flex min-h-[58px] justify-center lg:min-h-[68px]">
                        {answered && (
                            <Button size="lg" onClick={next} className="min-w-[200px] lg:min-h-[68px] lg:text-[21px]">
                                {isLast ? lang.play.done : lang.play.next}
                            </Button>
                        )}
                    </div>
                </div>
            </PlayFrame>
            <Confetti burst={runtime.burst} enabled={runtime.settings.fx} />
        </>
    );
}
