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

/** Màn ≥1280px: tất cả ô nằm trên một hàng (canvas F4L, 4 cột). Điện thoại và laptop nhỏ giữ 2 cột. */
const XL_COLUMNS: Record<number, string> = { 1: 'xl:grid-cols-1', 2: 'xl:grid-cols-2', 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4' };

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
        <section className="flex flex-col gap-3.5 lg:gap-[26px]" aria-label={text.instruction}>
            <div className="flex items-center justify-center gap-3.5 lg:justify-start lg:gap-[30px]">
                <button
                    type="button"
                    aria-label={text.replay}
                    onClick={() => ctx.speak(question.headword)}
                    className="mimi-focus bg-mimi-teal text-mimi-text shadow-mimi-btn-teal relative grid size-[84px] shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:translate-y-1 active:shadow-none lg:size-[120px]"
                >
                    {ctx.fx && (
                        <span
                            aria-hidden="true"
                            className="border-mimi-teal animate-mimi-ring pointer-events-none absolute inset-0 rounded-full border-4"
                        />
                    )}
                    <Volume2 className="size-[42px] lg:size-[58px]" strokeWidth={2.4} aria-hidden="true" />
                </button>
                <div className="text-left">
                    <p className="text-mimi-teal-ink text-base font-extrabold lg:text-[22px]">{text.instruction}</p>
                    <p
                        data-testid="n1-word"
                        className={cn(
                            'text-mimi-text text-[40px] leading-[1.05] font-extrabold lg:text-[64px] xl:text-[84px]',
                            solved && ctx.fx && 'animate-mimi-dance origin-left',
                        )}
                    >
                        {question.headword}
                    </p>
                    {question.ipa && <p className="text-mimi-text-muted text-[17px] font-semibold lg:text-2xl">{question.ipa}</p>}
                </div>
            </div>

            <div className={cn('grid grid-cols-2 gap-3.5 lg:gap-[22px]', XL_COLUMNS[Math.min(question.options.length, 4)])}>
                {question.options.map((option, n) => {
                    const isHint = showHint && option.id === hintOptionId;
                    const isSolvedPick = solved && choices[choices.length - 1] === option.id;
                    const state = isSolvedPick ? 'correct' : flashWrongId === option.id ? 'wrong' : 'default';

                    return (
                        <div key={option.id} className={cn(ctx.fx && 'animate-mimi-enter-delayed')} style={{ animationDelay: `${n * 0.08}s` }}>
                            <Tile
                                state={state}
                                disabled={solved}
                                onClick={() => choose(option.id)}
                                aria-label={fmt(text.optionLabel, { meaning: option.label })}
                                badgeClassName="-top-2 -right-2 size-[38px] border-4 border-white lg:-top-2.5 lg:-right-2.5 lg:size-[46px] lg:[&>svg]:size-6"
                                className={cn(
                                    'h-[136px] w-full rounded-[28px] p-0 lg:h-[clamp(110px,17vh,170px)] lg:rounded-[32px] xl:h-[clamp(160px,28.9vh,260px)]',
                                    solved && !isSolvedPick && 'opacity-40',
                                    isHint && ctx.fx && 'animate-mimi-hintp',
                                )}
                            >
                                <OptionImage url={option.imageUrl} label={option.label} />
                            </Tile>
                        </div>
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
            <span aria-hidden="true" className="text-mimi-text-muted px-3 text-center text-lg font-extrabold">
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
            className="size-[98px] object-contain select-none lg:size-[clamp(80px,12vh,120px)] xl:size-[clamp(100px,17.8vh,160px)]"
        />
    );
}
