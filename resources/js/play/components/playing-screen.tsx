import { Suspense, useCallback, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { SpeechNotice } from '@/components/speech/speech-notice';
import { lang } from '@/lang';
import { getGame, isSelfAdvancing } from '../games/registry';
import { type GameContext } from '../games/types';
import { useMediaQuery } from '../hooks/use-media-query';
import { useSyncStatus } from '../hooks/use-sync-status';
import { type AnswerSync, type AttemptBody } from '../lib/answer-sync';
import { isCorrectChoice, isCorrectPair } from '../lib/proof';
import { answersOf, emptySession, isFinished, recordResult } from '../lib/session';
import { type PlaySettings } from '../lib/settings';
import { type PlayPayload, type QuestionResult } from '../types';
import { Confetti } from './confetti';
import { ExitConfirm } from './exit-confirm';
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
    /** Bé xác nhận thoát giữa chừng: về màn Sẵn sàng (F3), lượt chưa xong vẫn nằm ở máy chủ như đã gửi. */
    onExit: () => void;
};

/**
 * F4 và khung chạy: lần lượt từng câu. Trò chỉ hiện một câu và gọi `ctx.finish(choices)`; ở đây lo phần còn lại:
 * thanh tiến độ, sao, Mimi, confetti, nút Tiếp/Xong, ghi attempt (có hàng đợi gửi lại khi mất mạng).
 */
export function PlayingScreen({ payload, settings, onSettingsChange, attemptKey, startedAtMs, sync, onFinished, onExit }: PlayingScreenProps) {
    const total = payload.questions.length;
    const [index, setIndex] = useState(0);
    const [session, setSession] = useState(emptySession);
    const [answered, setAnswered] = useState(false);
    const [confirmingExit, setConfirmingExit] = useState(false);
    const wide = useMediaQuery('(min-width: 1024px)');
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
                    answers: answersOf(next.results),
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
            // M1 chấm theo từng cặp (có `wordId`); các trò khác theo dấu băm chung của câu.
            check: (optionId, wordId) => (wordId === undefined ? isCorrectChoice(question, optionId) : isCorrectPair(question, wordId, optionId)),
            speak: (text, options) => speak(text, options),
            sound,
            say,
            celebrate,
            finish: (choices, extra) => {
                if (answeredRef.current) return;
                answeredRef.current = true;
                record({ questionId: question.id, game: question.game, wordId: question.wordId, choices, pairs: extra?.pairs, stars: extra?.stars });
                setAnswered(true);
            },
            isLast: index >= total - 1,
            next: () => advance(),
        };
        // `settings.fx` đổi giữa câu không được làm trò mất trạng thái: chỉ dựng lại khi sang câu khác.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [question?.id]);

    const Game = question ? getGame(question.game) : null;
    const isLast = index >= total - 1;

    function advance() {
        if (isLast) {
            onFinished(sessionRef.current.stars);

            return;
        }
        answeredRef.current = false;
        setIndex(index + 1);
        setAnswered(false);
    }

    // N2 tự có nút Thẻ tiếp/Xong (mờ khi chưa lật), khung không vẽ thêm nút Tiếp.
    const nextButton = answered && !(question && isSelfAdvancing(question.game)) && (
        <Button size="lg" onClick={advance} className={wide ? 'min-h-[68px] px-16 text-[26px]' : 'min-h-[58px] w-full text-[21px]'}>
            {isLast ? lang.play.done : lang.play.next}
        </Button>
    );

    return (
        <>
            <PlayFrame
                header={
                    <PlayHeader
                        variant="playing"
                        studentName={payload.student?.name ?? null}
                        stars={session.stars}
                        settings={runtime.settings}
                        onSettingsChange={runtime.changeSettings}
                        progress={{ total, done: session.results.length }}
                        onExit={() => setConfirmingExit(true)}
                    />
                }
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
                {/* Điện thoại: trò ở trên, Mimi + Tiếp dính đáy. Laptop: cột trái 340px là Mimi, cột phải là trò và nút Tiếp (canvas F4/F4L). */}
                <div className="flex flex-1 flex-col lg:flex-row lg:gap-14">
                    <div className="order-1 flex min-w-0 flex-col gap-3 pt-0.5 lg:order-2 lg:flex-1 lg:justify-center lg:gap-[26px]">
                        <Suspense fallback={<p className="text-mimi-text-muted text-center font-semibold">{lang.play.ready.loading}</p>}>
                            {Game && ctx && <Game key={question?.id} ctx={ctx} />}
                        </Suspense>
                        {wide && <div className="flex h-[72px] items-center justify-end">{nextButton}</div>}
                    </div>

                    <div className="order-2 mt-auto lg:order-1 lg:mt-0 lg:flex lg:w-[340px] lg:flex-none lg:flex-col lg:items-center lg:justify-center">
                        <div className="play-dock bg-mimi-play-bg/90 sticky bottom-0 z-10 flex w-full flex-col gap-1.5 pt-1 lg:static lg:bg-transparent lg:pt-0">
                            <MimiCoach
                                coach={runtime.coach}
                                animated={runtime.settings.fx}
                                layout={wide ? 'above' : 'beside'}
                                size={wide ? 270 : 84}
                            />
                            {!wide && <div className="flex min-h-[58px] items-center">{nextButton}</div>}
                        </div>
                    </div>
                </div>
            </PlayFrame>
            {confirmingExit && <ExitConfirm onStay={() => setConfirmingExit(false)} onLeave={onExit} />}
            <Confetti burst={runtime.burst} enabled={runtime.settings.fx} />
        </>
    );
}
