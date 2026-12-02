import { type PlayQuestion } from '../types';
import { sha256Hex } from './sha256';

/**
 * Chấm đúng/sai TỨC THÌ trên máy bé, không cần mạng. Công thức khớp `App\Support\Play\AnswerProof`:
 *   proof = sha256("<salt>:<id ô đúng>")
 * Chỉ để phản hồi (xanh/đỏ, Mimi). Điểm thật do máy chủ chấm lại từ bản chụp bài, không tin kết quả này.
 */
export function isCorrectChoice(question: Pick<PlayQuestion, 'salt' | 'proof'>, optionId: number): boolean {
    return sha256Hex(`${question.salt}:${optionId}`) === question.proof;
}
