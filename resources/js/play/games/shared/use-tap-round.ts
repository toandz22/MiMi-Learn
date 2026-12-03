import { useEffect, useMemo, useState } from 'react';

import { fmt } from '@/lang';
import { type GameContext } from '../types';
import { useTimers } from './use-timers';

/** Độ trễ trước khi đọc từ lúc vào câu và đọc lại sau khi chạm sai (F4: ~0,7 giây). */
export const SPEAK_DELAY_MS = 700;
/** Ô sai chỉ đỏ và rung một lúc rồi về bình thường, để bé thử lại không giới hạn. */
export const WRONG_FLASH_MS = 700;

export type TapRoundText = { mimiStart: string; correct: string; wrong: string; hint: string };

/**
 * Luật dùng chung của các trò "nghe một từ rồi chạm đáp án" (N1 hình, L1 chữ), theo F4:
 *  - vào câu: Mimi chào, đọc từ sau ~0,7s;
 *  - chạm đúng: tiếng đúng, đọc lại từ, Mimi vui, confetti, báo xong (khung tính sao 3/2/1 từ số lần chạm);
 *  - chạm sai: ô đỏ rung ~0,7s, tiếng buzz, đọc lại thật chậm sau 0,7s, thử lại không giới hạn;
 *  - sai ≥ 2 lần: ô đúng nhấp nháy.
 */
export function useTapRound(ctx: GameContext, text: TapRoundText) {
    const { question } = ctx;
    const [choices, setChoices] = useState<number[]>([]);
    const [flashWrongId, setFlashWrongId] = useState<number | null>(null);
    const [solved, setSolved] = useState(false);
    const later = useTimers();

    const wrongCount = choices.length - (solved ? 1 : 0);
    const showHint = !solved && wrongCount >= 2;
    // Chỉ dò ô đúng khi cần gợi ý (mỗi lần dò là một lần băm mỗi ô).
    const hintOptionId = useMemo(
        () => (showHint ? (question.options.find((option) => ctx.check(option.id))?.id ?? null) : null),
        [showHint, question.options, ctx],
    );

    useEffect(() => {
        ctx.say(text.mimiStart);
        later(() => ctx.speak(question.headword), SPEAK_DELAY_MS);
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

        setFlashWrongId(optionId);
        later(() => setFlashWrongId(null), WRONG_FLASH_MS);
        ctx.sound('wrong');
        ctx.say(next.length >= 2 ? text.hint : text.wrong, { tone: 'wrong', mood: 'sad' });
        later(() => ctx.speak(question.headword, { slow: true }), SPEAK_DELAY_MS);
    }

    return { choices, solved, flashWrongId, showHint, hintOptionId, choose };
}
