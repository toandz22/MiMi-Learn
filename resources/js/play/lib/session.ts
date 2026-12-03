import { type QuestionResult } from '../types';
import { type AttemptBody } from './answer-sync';

/**
 * Tiến độ, sao và tổng kết của một lượt chơi (thuần, không phụ thuộc React để dễ test).
 * Luật sao theo F4 (docs/screens/f-be-va-phu-huynh-choi.md): đúng ngay lần 1 → 3 sao; sau 1 lần sai → 2; sau ≥ 2 lần sai → 1.
 * [Suy ra] P2.08 sẽ đổi kiểu phản hồi theo tuổi; hàm này là chỗ duy nhất tính sao.
 */
export function starsForChoices(choiceCount: number): number {
    const wrong = Math.max(0, choiceCount - 1);

    return wrong === 0 ? 3 : wrong === 1 ? 2 : 1;
}

export type PlaySessionState = {
    results: QuestionResult[];
    stars: number;
};

export const emptySession: PlaySessionState = { results: [], stars: 0 };

/** Ghi kết quả một câu. Ghi lại cùng một câu (gửi trùng) thì thay chứ không cộng thêm sao hay thêm dòng. */
export function recordResult(state: PlaySessionState, result: QuestionResult): PlaySessionState {
    if (state.results.some((r) => r.questionId === result.questionId)) return state;

    // Trò tự tính sao (M1 cộng theo cặp, M6 có đáp án hiện ra, N2 +1 khi lật); mặc định theo số lần chạm.
    return { results: [...state.results, result], stars: state.stars + (result.stars ?? starsForChoices(result.choices.length)) };
}

/** Kết quả gửi máy chủ: mỗi từ một dòng (M1 tách theo cặp). */
export function answersOf(results: QuestionResult[]): AttemptBody['answers'] {
    return results.flatMap((r) =>
        r.pairs
            ? r.pairs.map((p) => ({ game: r.game, word_id: p.wordId, choices: p.choices }))
            : [{ game: r.game, word_id: r.wordId, choices: r.choices }],
    );
}

/** Mỗi câu một đoạn của thanh tiến độ: true = đã xong (xanh ngọc), false = chưa (trắng). */
export function progressSegments(total: number, done: number): boolean[] {
    return Array.from({ length: total }, (_, i) => i < done);
}

export function isFinished(state: PlaySessionState, total: number): boolean {
    return total > 0 && state.results.length >= total;
}

/** Số câu bé chạm đúng ngay lần đầu (chỉ để hiển thị; điểm lưu do máy chủ chấm). */
export function firstTryCorrect(results: QuestionResult[], isCorrect: (r: QuestionResult) => boolean): number {
    return results.filter((r) => isCorrect(r)).length;
}
