import { Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/mimi/button';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { OptionImage } from './shared/option-image';
import { useTimers } from './shared/use-timers';
import { type GameProps } from './types';

/** Thẻ rung nhẹ ~0,5 giây khi bé bấm `Thẻ tiếp` lúc chưa lật. */
const NUDGE_MS = 500;

/**
 * N2 Thẻ học từ (F6): chạm thẻ để lật (mặt trước hình, mặt sau từ + IPA + nghĩa), chạm lần nữa lật lại.
 * KHÔNG chấm điểm; mỗi thẻ được lật lần đầu cộng 1 sao. `Thẻ tiếp` mờ 55% khi chưa lật; bấm lúc đó thì Mimi `oops`
 * và thẻ rung nhẹ để nhắc lật trước. Thẻ cuối đã lật: nút thành `Xong` (+ confetti). Trò tự có nút này (`selfAdvance`).
 */
export default function FlashCards({ ctx }: GameProps) {
    const { question } = ctx;
    const text = lang.play.n2;
    const [flipped, setFlipped] = useState(false);
    const [nudge, setNudge] = useState(false);
    const reported = useRef(false);
    const later = useTimers();

    useEffect(() => {
        ctx.say(text.mimiStart);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function flip() {
        const next = !flipped;
        setFlipped(next);
        if (!next) return;

        ctx.speak(question.headword);
        ctx.say(fmt(text.flipped, { word: question.headword }), { tone: 'correct', mood: 'happy' });

        // Lần lật đầu của thẻ: +1 sao và ghi xong thẻ (không chấm). Lật lại về sau không cộng thêm.
        if (!reported.current) {
            reported.current = true;
            ctx.sound('correct');
            if (ctx.isLast) ctx.celebrate();
            ctx.finish([question.wordId], { stars: 1 });
        }
    }

    function next() {
        if (!reported.current) {
            ctx.sound('wrong');
            ctx.say(text.flipFirst, { tone: 'wrong', mood: 'sad' });
            setNudge(true);
            later(() => setNudge(false), NUDGE_MS);

            return;
        }
        ctx.next();
    }

    return (
        <section className="flex flex-col items-center gap-3.5 lg:items-stretch lg:gap-[26px]" aria-label={text.instruction}>
            <p className="text-mimi-teal-ink text-base font-extrabold lg:text-[22px]">{text.instruction}</p>

            <div className={cn('w-full max-w-[420px] self-center [perspective:1200px] lg:max-w-[640px]', nudge && ctx.fx && 'animate-mimi-shake')}>
                <button
                    type="button"
                    data-testid="n2-card"
                    data-flipped={flipped}
                    aria-label={flipped ? fmt(text.cardBack, { word: question.headword, meaning: question.meaningVi }) : text.cardFront}
                    onClick={flip}
                    className={cn(
                        'mimi-focus relative block h-[300px] w-full cursor-pointer rounded-[32px] [transform-style:preserve-3d] lg:h-[clamp(300px,46vh,420px)]',
                        ctx.fx && 'transition-transform duration-500',
                        flipped && '[transform:rotateY(180deg)]',
                    )}
                >
                    <span
                        aria-hidden={flipped}
                        className="border-mimi-pink-border shadow-mimi-tile absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[32px] border-4 bg-white p-4 [backface-visibility:hidden]"
                    >
                        <OptionImage url={question.imageUrl} label={question.meaningVi} className="size-[170px] lg:size-[clamp(170px,28vh,260px)]" />
                        <span className="text-mimi-text text-xl font-extrabold lg:text-[28px]">{text.question}</span>
                        <span className="text-mimi-text-muted text-sm font-bold lg:text-lg">{text.flipHint}</span>
                    </span>
                    <span
                        aria-hidden={!flipped}
                        className="border-mimi-teal bg-mimi-teal-50 shadow-mimi-tile-correct absolute inset-0 flex [transform:rotateY(180deg)] flex-col items-center justify-center gap-2 rounded-[32px] border-4 p-4 [backface-visibility:hidden]"
                    >
                        <span data-testid="n2-word" className="text-mimi-text text-[52px] leading-none font-extrabold lg:text-[84px]">
                            {question.headword}
                        </span>
                        {question.ipa && <span className="text-mimi-text-muted text-xl font-semibold lg:text-3xl">{question.ipa}</span>}
                        <span className="text-mimi-teal-ink text-2xl font-extrabold lg:text-4xl">{question.meaningVi}</span>
                    </span>
                </button>
            </div>

            <div className="flex w-full max-w-[420px] items-center gap-3 self-center lg:max-w-[640px] lg:justify-center lg:gap-5">
                <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => ctx.speak(question.headword)}
                    className="flex-1 gap-2 lg:min-h-[68px] lg:flex-none lg:px-10 lg:text-[22px]"
                >
                    <Volume2 className="size-6" aria-hidden="true" />
                    {text.replay}
                </Button>
                <Button
                    size="lg"
                    onClick={next}
                    aria-disabled={!flipped}
                    className={cn('flex-1 lg:min-h-[68px] lg:flex-none lg:px-12 lg:text-[22px]', !flipped && 'opacity-55')}
                >
                    {ctx.isLast ? lang.play.done : text.nextCard}
                </Button>
            </div>
        </section>
    );
}
