import { Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Tile } from '@/components/mimi/tile';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { type GameProps } from './types';

/** Độ trễ trước khi đọc từ lúc vào câu và đọc lại sau khi chạm sai (F4: ~0,7 giây). */
const SPEAK_DELAY_MS = 700;
/** Ô sai chỉ đỏ và rung một lúc rồi về bình thường, để bé thử lại không giới hạn. */
const WRONG_FLASH_MS = 700;

/** Laptop: tất cả ô nằm trên một hàng cho vừa màn thấp (không phải cuộn mới thấy ô cuối). Điện thoại luôn 2 cột. */
const LAPTOP_COLUMNS: Record<number, string> = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

/**
 * N1 Nghe và chạm (F4, docs/screens/f-be-va-phu-huynh-choi.md): nghe một từ, chạm hình đúng.
 * - vào câu: đọc từ sau ~0,7s; chạm đúng: ô xanh ngọc, các ô khác mờ 40%, đọc lại, Mimi vui, confetti, từ nhảy;
 * - chạm sai: ô rung và đỏ, tiếng buzz, đọc lại thật chậm sau 0,7s, thử lại không giới hạn;
 * - sai ≥ 2 lần: ô đúng nhấp nháy. Sao do khung tính (3/2/1).
 */
export default function ListenAndTap({ ctx }: GameProps) {
    const { question } = ctx;
    const text = lang.play.n1;
    const [choices, setChoices] = useState<number[]>([]);
    const [flashWrongId, setFlashWrongId] = useState<number | null>(null);
    const [solved, setSolved] = useState(false);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    const wrongCount = choices.length - (solved ? 1 : 0);
    const showHint = !solved && wrongCount >= 2;
    // Chỉ dò ô đúng khi cần gợi ý (mỗi lần dò là một lần băm mỗi ô).
    const hintOptionId = useMemo(
        () => (showHint ? (question.options.find((option) => ctx.check(option.id))?.id ?? null) : null),
        [showHint, question.options, ctx],
    );

    const later = (fn: () => void, ms: number) => {
        timers.current.push(setTimeout(fn, ms));
    };

    useEffect(() => {
        const pending = timers.current;
        ctx.say(text.mimiStart);
        later(() => ctx.speak(question.headword), SPEAK_DELAY_MS);

        return () => pending.forEach(clearTimeout);
        // Chỉ chạy một lần khi vào câu (khung gắn lại trò theo từng câu bằng key).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function choose(optionId: number) {
        if (solved) return;

        const next = [...choices, optionId];
        setChoices(next);

        if (ctx.check(optionId)) {
            setSolved(true);
            ctx.sound('correct');
            ctx.speak(question.headword);
            ctx.say(fmt(text.correct, { word: question.headword, meaning: question.meaningVi }), { tone: 'correct', mood: 'happy' });
            ctx.celebrate();
            ctx.finish(next);

            return;
        }

        const wrongSoFar = next.length;
        setFlashWrongId(optionId);
        later(() => setFlashWrongId(null), WRONG_FLASH_MS);
        ctx.sound('wrong');
        ctx.say(wrongSoFar >= 2 ? text.hint : text.wrong, { tone: 'wrong', mood: 'sad' });
        later(() => ctx.speak(question.headword, { slow: true }), SPEAK_DELAY_MS);
    }

    return (
        <section className="flex flex-col items-center gap-5" aria-label={text.instruction}>
            <p className="text-mimi-text text-center text-lg font-extrabold lg:text-xl">{text.instruction}</p>

            <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-4">
                    <p
                        data-testid="n1-word"
                        className={cn('text-mimi-ink text-5xl leading-tight font-extrabold lg:text-6xl', solved && ctx.fx && 'animate-mimi-dance')}
                    >
                        {question.headword}
                    </p>
                    <button
                        type="button"
                        aria-label={text.replay}
                        onClick={() => ctx.speak(question.headword)}
                        className="mimi-focus bg-mimi-pink text-mimi-ink shadow-mimi-btn-pink relative grid size-14 shrink-0 cursor-pointer place-items-center rounded-full active:translate-y-1 active:shadow-none lg:size-16"
                    >
                        {ctx.fx && (
                            <span
                                aria-hidden="true"
                                className="border-mimi-pink animate-mimi-ring pointer-events-none absolute inset-0 rounded-full border-4"
                            />
                        )}
                        <Volume2 className="size-7" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                </div>
                {question.ipa && <p className="text-mimi-text-muted text-lg font-semibold">{question.ipa}</p>}
            </div>

            <div
                className={cn(
                    'grid w-full max-w-[560px] grid-cols-2 gap-4 lg:max-w-[820px] lg:gap-5',
                    LAPTOP_COLUMNS[Math.min(question.options.length, 4)],
                )}
            >
                {question.options.map((option) => {
                    const isHint = showHint && option.id === hintOptionId;
                    const isSolvedPick = solved && choices[choices.length - 1] === option.id;
                    const state = isSolvedPick ? 'correct' : flashWrongId === option.id ? 'wrong' : 'default';

                    return (
                        <Tile
                            key={option.id}
                            state={state}
                            disabled={solved}
                            onClick={() => choose(option.id)}
                            aria-label={fmt(text.optionLabel, { meaning: option.label })}
                            className={cn(
                                'aspect-[1/0.95] flex-col gap-1.5 p-2 lg:p-3',
                                solved && !isSolvedPick && 'opacity-40',
                                isHint && ctx.fx && 'animate-mimi-hintp',
                            )}
                        >
                            <OptionImage url={option.imageUrl} label={option.label} />
                            <span className="text-mimi-text text-sm leading-tight font-bold">{option.label}</span>
                        </Tile>
                    );
                })}
            </div>
        </section>
    );
}

/** Hình ô đáp án. Hình hỏng hoặc chưa có thì hiện chữ nghĩa, ô vẫn chạm được (không bao giờ treo vì hình). */
function OptionImage({ url, label }: { url: string | null; label: string }) {
    const [broken, setBroken] = useState(false);

    if (!url || broken) {
        return (
            <span
                aria-hidden="true"
                className="bg-mimi-pink-50 text-mimi-text-muted grid min-h-0 flex-1 place-items-center self-stretch rounded-xl text-sm font-semibold"
            >
                {label}
            </span>
        );
    }

    return (
        <img
            src={url}
            alt=""
            draggable={false}
            decoding="async"
            onError={() => setBroken(true)}
            className="min-h-0 w-full flex-1 rounded-xl object-contain select-none"
        />
    );
}
