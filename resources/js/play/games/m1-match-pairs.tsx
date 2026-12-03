import { useEffect, useMemo, useState } from 'react';

import { Tile, type TileState } from '@/components/mimi/tile';
import { fmt, lang } from '@/lang';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '../hooks/use-media-query';
import { type PairResult } from '../types';
import { OptionImage } from './shared/option-image';
import { SPEAK_DELAY_MS, WRONG_FLASH_MS } from './shared/use-tap-round';
import { useTimers } from './shared/use-timers';
import { type GameProps } from './types';

/** Confetti kéo dài khi xong cả vòng (F5): một đợt nữa sau chừng này mili giây. */
const SECOND_BURST_MS = 700;

/**
 * M1 Ghép cặp từ và hình (F5): CHẠM một từ trước, rồi CHẠM hình của nó (không kéo thả, không nối dây).
 *  - chạm từ: từ đổi xanh ngọc (đang chọn), đọc từ;
 *  - chạm đúng hình: cả hai xanh ngọc và khóa, đọc từ, Mimi vui; sai: hình rung đỏ, Mimi buồn, đọc lại từ sau ~0,7s;
 *  - chạm hình khi chưa chọn từ: không làm gì, Mimi nhắc "Chạm vào một từ trước nhé!";
 *  - sai ≥ 2 lần với từ đang chọn: hình đúng nhấp nháy.
 * Sao: cặp đúng ngay lần 1 = 3, sau đó = 2. Một câu là một vòng 2–3 cặp; xong vòng thì khung hiện Tiếp/Xong.
 * Kết quả ghi từng từ một dòng (`pairs`), `choices` = mọi hình đã chạm theo thứ tự.
 */
export default function MatchPairs({ ctx }: GameProps) {
    const { question } = ctx;
    const text = lang.play.m1;
    const wide = useMediaQuery('(min-width: 1024px)');
    const pairs = useMemo(() => question.pairs ?? [], [question.pairs]);
    const [selected, setSelected] = useState<number | null>(null);
    const [matched, setMatched] = useState<number[]>([]);
    const [tried, setTried] = useState<Record<number, number[]>>({});
    const [flashWrongId, setFlashWrongId] = useState<number | null>(null);
    const later = useTimers();

    useEffect(() => {
        ctx.say(text.mimiStart);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const selectedPair = pairs.find((p) => p.wordId === selected) ?? null;
    const wrongForSelected = selected !== null ? (tried[selected]?.length ?? 0) : 0;
    const hintOptionId = useMemo(
        () => (selected !== null && wrongForSelected >= 2 ? (question.options.find((o) => ctx.check(o.id, selected))?.id ?? null) : null),
        [selected, wrongForSelected, question.options, ctx],
    );

    function pickWord(wordId: number) {
        if (matched.includes(wordId)) return;
        const pair = pairs.find((p) => p.wordId === wordId);
        if (!pair) return;

        setSelected(wordId);
        ctx.speak(pair.headword);
    }

    function pickImage(optionId: number) {
        if (matched.includes(optionId)) return;

        if (selected === null || !selectedPair) {
            ctx.say(text.pickWordFirst, { mood: 'sad' });

            return;
        }

        const choicesForWord = [...(tried[selected] ?? []), optionId];
        const nextTried = { ...tried, [selected]: choicesForWord };
        setTried(nextTried);

        if (ctx.check(optionId, selected)) {
            const nextMatched = [...matched, selected];
            setMatched(nextMatched);
            setSelected(null);
            ctx.sound('correct');
            ctx.speak(selectedPair.headword);

            if (nextMatched.length < pairs.length) {
                ctx.say(fmt(text.pairCorrect, { word: selectedPair.headword, meaning: selectedPair.meaningVi }), { tone: 'correct', mood: 'happy' });
                ctx.celebrate();

                return;
            }

            // Xong cả vòng: confetti kéo dài, báo khung ghi kết quả (khung hiện Tiếp/Xong).
            ctx.say(text.allDone, { tone: 'correct', mood: 'cheer' });
            ctx.celebrate();
            later(() => ctx.celebrate(), SECOND_BURST_MS);
            const results: PairResult[] = pairs.map((p) => ({ wordId: p.wordId, choices: nextTried[p.wordId] ?? [] }));
            const stars = results.reduce((sum, r) => sum + (r.choices.length === 1 ? 3 : 2), 0);
            ctx.finish(
                results.flatMap((r) => r.choices),
                { pairs: results, stars },
            );

            return;
        }

        setFlashWrongId(optionId);
        later(() => setFlashWrongId(null), WRONG_FLASH_MS);
        ctx.sound('wrong');
        ctx.say(choicesForWord.length >= 2 ? text.hint : text.wrong, { tone: 'wrong', mood: 'sad' });
        later(() => ctx.speak(selectedPair.headword, { slow: true }), SPEAK_DELAY_MS);
    }

    const wordState = (wordId: number): TileState => (matched.includes(wordId) ? 'correct' : selected === wordId ? 'selected' : 'default');
    const imageState = (optionId: number): TileState => (matched.includes(optionId) ? 'correct' : flashWrongId === optionId ? 'wrong' : 'default');

    return (
        <section className="flex flex-col gap-3 lg:gap-[26px]" aria-label={wide ? text.instructionWide : text.instruction}>
            <p className="text-mimi-teal-ink text-center text-base font-extrabold lg:text-left lg:text-[22px]">
                {wide ? text.instructionWide : text.instruction}
            </p>

            <div className="grid grid-cols-2 gap-3.5 lg:mx-auto lg:w-full lg:max-w-[760px] lg:gap-[34px]">
                <div role="group" aria-label={text.wordsGroup} className="flex flex-col gap-3.5 lg:gap-[22px]">
                    {pairs.map((pair, n) => (
                        <div key={pair.wordId} className={cn(ctx.fx && 'animate-mimi-enter-delayed')} style={{ animationDelay: `${n * 0.08}s` }}>
                            <Tile
                                data-testid={`m1-word-${pair.wordId}`}
                                state={wordState(pair.wordId)}
                                disabled={matched.includes(pair.wordId)}
                                onClick={() => pickWord(pair.wordId)}
                                aria-label={fmt(text.wordLabel, { word: pair.headword })}
                                badgeClassName="-top-2 -right-2 size-[34px] border-4 border-white lg:size-[42px] lg:[&>svg]:size-6"
                                className={cn(
                                    'h-[96px] w-full rounded-[24px] px-2 text-[26px] lg:h-[clamp(96px,16vh,150px)] lg:rounded-[28px] lg:text-[34px]',
                                    // Từ đang chọn đổi xanh ngọc (canvas F5), khác ô "chọn" mặc định màu hồng.
                                    wordState(pair.wordId) === 'selected' &&
                                        'border-mimi-teal bg-mimi-teal-50 text-mimi-teal-ink shadow-mimi-tile-correct',
                                )}
                            >
                                <span aria-hidden="true">{pair.headword}</span>
                            </Tile>
                        </div>
                    ))}
                </div>

                <div role="group" aria-label={text.imagesGroup} className="flex flex-col gap-3.5 lg:gap-[22px]">
                    {question.options.map((option, n) => (
                        <div key={option.id} className={cn(ctx.fx && 'animate-mimi-enter-delayed')} style={{ animationDelay: `${n * 0.08 + 0.04}s` }}>
                            <Tile
                                data-testid={`m1-image-${option.id}`}
                                state={imageState(option.id)}
                                disabled={matched.includes(option.id)}
                                onClick={() => pickImage(option.id)}
                                aria-label={fmt(text.imageLabel, { meaning: option.label })}
                                badgeClassName="-top-2 -right-2 size-[34px] border-4 border-white lg:size-[42px] lg:[&>svg]:size-6"
                                className={cn(
                                    'h-[96px] w-full rounded-[24px] p-0 lg:h-[clamp(96px,16vh,150px)] lg:rounded-[28px]',
                                    option.id === hintOptionId && ctx.fx && 'animate-mimi-hintp',
                                )}
                            >
                                <OptionImage url={option.imageUrl} label={option.label} className="size-[72px] lg:size-[clamp(72px,12vh,120px)]" />
                            </Tile>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
