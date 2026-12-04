import { Volume2 } from 'lucide-react';

import { Tile } from '@/components/mimi/tile';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { useTapRound } from './shared/use-tap-round';
import { type GameProps } from './types';

/**
 * L1 Trắc nghiệm chữ (nhóm 8–10). [Suy ra] Canvas chưa có màn riêng nên dựng theo khung F4 (Nghe và chạm) nhưng đáp án là
 * CHỮ: bé nghe và thấy từ tiếng Anh, chọn nghĩa tiếng Việt đúng trong 4 đáp án. Luật y hệt N1 (đọc từ sau ~0,7s, chạm sai
 * đọc lại chậm, sai ≥ 2 thì đáp án đúng nhấp nháy, sao 3/2/1): dùng chung `useTapRound`.
 */
export default function WordQuiz({ ctx }: GameProps) {
    const { question } = ctx;
    const text = lang.play.l1;
    const { choices, solved, flashWrongId, showHint, hintOptionId, choose } = useTapRound(ctx, text);

    return (
        <section className="flex flex-col gap-3.5 lg:gap-[26px]" aria-label={text.instruction}>
            <div className="flex items-center justify-center gap-3.5 lg:justify-start lg:gap-[30px]">
                <button
                    type="button"
                    aria-label={text.replay}
                    onClick={() => ctx.speak(question.headword)}
                    className="play-hear mimi-focus bg-mimi-teal text-mimi-text shadow-mimi-btn-teal relative grid size-[84px] shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:translate-y-1 active:shadow-none lg:size-[120px]"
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
                        data-testid="l1-word"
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

            {/* Đáp án chữ: điện thoại một cột (mỗi ô một dòng cho dễ đọc), laptop hai cột. */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-[22px]">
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
                                badgeClassName="-top-2 -right-2 size-[34px] border-4 border-white lg:size-[42px] lg:[&>svg]:size-6"
                                className={cn(
                                    'min-h-[64px] w-full rounded-[24px] px-5 py-3 text-[22px] lg:min-h-[clamp(76px,12vh,110px)] lg:rounded-[28px] lg:text-[28px]',
                                    solved && !isSolvedPick && 'opacity-40',
                                    isHint && ctx.fx && 'animate-mimi-hintp',
                                )}
                            >
                                <span aria-hidden="true">{option.label}</span>
                            </Tile>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
