import { Check, Volume2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Tile, type TileState } from '@/components/mimi/tile';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { OptionImage } from './shared/option-image';
import { SPEAK_DELAY_MS, WRONG_FLASH_MS } from './shared/use-tap-round';
import { useTimers } from './shared/use-timers';
import { type GameProps } from './types';

/** Lựa chọn của M6, khớp `QuestionCatalog::M6_TRUE/M6_FALSE` ở máy chủ. */
const YES = 1;
const NO = 0;

/**
 * M6 Đúng hay sai (F7): hình + một từ, bé chọn `Đúng` hay `Sai` (từ có khớp hình không).
 * Luật có thử lại MỘT lần:
 *  - chọn đúng: thẻ xanh ngọc, Mimi vui; nếu cặp không khớp thì Mimi giải thích ("Đây là con chó (dog), không phải fish!");
 *  - sai lần 1: "Chưa đúng. Bé thử lại một lần nữa nhé!"; sai lần 2: HIỆN đáp án kèm giải thích (xong câu).
 * Sao: đúng ngay = 3, sau thử lại = 2, phải hiện đáp án = 1 [Suy ra: canvas chỉ nói 3 và 2].
 * P2.08: nhóm 2–4 không điểm thua; ở đây theo luật F7.
 */
export default function TrueOrFalse({ ctx }: GameProps) {
    const { question } = ctx;
    const text = lang.play.m6;
    const shown = question.shownWord ?? question.headword;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const isMatch = useMemo(() => ctx.check(YES), []); // một lần băm; kết quả dùng cho lời giải thích và đáp án hiện ra
    const answerId = isMatch ? YES : NO;

    const [choices, setChoices] = useState<number[]>([]);
    const [flashWrongId, setFlashWrongId] = useState<number | null>(null);
    const [solved, setSolved] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const later = useTimers();
    const done = solved || revealed;

    useEffect(() => {
        ctx.say(text.mimiStart);
        later(() => ctx.speak(shown), SPEAK_DELAY_MS);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const explain = (template: string) => fmt(template, { word: question.headword, meaning: question.meaningVi, shown });

    function choose(optionId: number) {
        if (done) return;

        const next = [...choices, optionId];
        setChoices(next);

        if (optionId === answerId) {
            setSolved(true);
            ctx.sound('correct');
            // Cặp không khớp: đọc từ ĐÚNG của hình để bé nghe cách đọc (từ hiện cạnh hình đã đọc lúc vào câu).
            ctx.speak(question.headword);
            ctx.say(explain(isMatch ? text.correctMatch : text.correctMismatch), { tone: 'correct', mood: 'happy' });
            ctx.celebrate();
            ctx.finish(next, { stars: next.length === 1 ? 3 : 2 });

            return;
        }

        ctx.sound('wrong');
        setFlashWrongId(optionId);
        later(() => setFlashWrongId(null), WRONG_FLASH_MS);

        if (next.length === 1) {
            ctx.say(text.retry, { tone: 'wrong', mood: 'sad' });
            later(() => ctx.speak(shown, { slow: true }), SPEAK_DELAY_MS);

            return;
        }

        // Sai lần 2: hiện đáp án rồi cho sang câu sau.
        setRevealed(true);
        ctx.say(explain(isMatch ? text.revealMatch : text.revealMismatch), { tone: 'default', mood: 'idle' });
        later(() => ctx.speak(question.headword), SPEAK_DELAY_MS);
        ctx.finish(next, { stars: 1 });
    }

    function stateOf(optionId: number): TileState {
        if (solved && choices[choices.length - 1] === optionId) return 'correct';
        if (revealed && optionId === answerId) return 'correct';
        if (flashWrongId === optionId) return 'wrong';

        return 'default';
    }

    const cardState: TileState = solved || revealed ? 'correct' : 'default';
    const buttons = [
        { id: YES, label: text.yes, icon: Check },
        { id: NO, label: text.no, icon: X },
    ];

    return (
        <section className="flex flex-col gap-3.5 lg:gap-[26px]" aria-label={text.instruction}>
            <p className="text-mimi-teal-ink text-center text-base font-extrabold lg:text-left lg:text-[22px]">{text.instruction}</p>

            <div
                data-testid="m6-card"
                data-state={cardState}
                aria-label={fmt(text.cardLabel, { meaning: question.meaningVi, shown })}
                className={cn(
                    'flex items-center gap-4 rounded-[28px] border-4 bg-white p-3.5 lg:gap-8 lg:rounded-[32px] lg:p-6',
                    cardState === 'correct'
                        ? 'border-mimi-teal bg-mimi-teal-50 shadow-mimi-tile-correct'
                        : 'border-mimi-pink-border shadow-mimi-tile',
                    cardState === 'correct' && ctx.fx && 'animate-mimi-alive',
                )}
            >
                <div className="bg-mimi-play-bg grid size-[120px] shrink-0 place-items-center rounded-[22px] lg:size-[clamp(140px,24vh,220px)] lg:rounded-[26px]">
                    <OptionImage url={question.imageUrl} label={question.meaningVi} className="size-[96px] lg:size-[clamp(110px,19vh,180px)]" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <button
                        type="button"
                        aria-label={text.replay}
                        onClick={() => ctx.speak(shown)}
                        className="play-hear mimi-focus bg-mimi-teal text-mimi-text shadow-mimi-btn-teal grid size-11 cursor-pointer place-items-center rounded-full transition-transform active:translate-y-1 active:shadow-none lg:size-[60px]"
                    >
                        <Volume2 className="size-6 lg:size-8" strokeWidth={2.4} aria-hidden="true" />
                    </button>
                    <p
                        data-testid="m6-word"
                        className="text-mimi-text text-[34px] leading-[1.05] font-extrabold break-words lg:text-[56px] xl:text-[72px]"
                    >
                        {shown}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 lg:gap-[22px]">
                {buttons.map(({ id, label, icon: Icon }) => (
                    <Tile
                        key={id}
                        state={stateOf(id)}
                        disabled={done}
                        onClick={() => choose(id)}
                        badgeClassName="-top-2 -right-2 size-[34px] border-4 border-white lg:size-[42px] lg:[&>svg]:size-6"
                        className={cn(
                            'min-h-[88px] w-full flex-col gap-1 rounded-[28px] text-[28px] lg:min-h-[clamp(96px,15vh,140px)] lg:rounded-[32px] lg:text-[36px]',
                            done && stateOf(id) === 'default' && 'opacity-40',
                        )}
                    >
                        <Icon aria-hidden="true" className="size-7 lg:size-9" strokeWidth={3.2} />
                        {label}
                    </Tile>
                ))}
            </div>
        </section>
    );
}
