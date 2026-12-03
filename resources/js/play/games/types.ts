import { type ComponentType } from 'react';

import { type MimiBubbleTone, type MimiMood } from '@/components/mimi/mimi-mascot';
import { type SoundKind } from '../lib/sounds';
import { type PairResult, type PlayQuestion } from '../types';

/**
 * Hợp đồng giữa khung chạy (GameShell) và từng trò. Một trò CHỈ hiện một câu và báo kết quả;
 * khung lo thanh tiến độ, sao, Mimi và bong bóng, confetti, âm thanh, giọng đọc, nút Tiếp, ghi attempt, mất mạng.
 */
export type GameContext = {
    question: PlayQuestion;
    /** Hiệu ứng đang bật (trò dùng để bỏ animation riêng của nó khi tắt). */
    fx: boolean;
    /**
     * Chấm tức thì bằng dấu băm cục bộ (chạy được khi mất mạng). Chỉ để phản hồi: điểm thật do máy chủ chấm lại.
     */
    check(optionId: number, wordId?: number): boolean;
    /** Đọc một từ bằng giọng của bài (Anh–Anh/Anh–Mỹ, nam/nữ, tốc độ). `slow`: đọc thật chậm để bé nhắc theo. */
    speak(text: string, options?: { slow?: boolean }): void;
    sound(kind: SoundKind): void;
    /** Mimi nói (bong bóng) và đổi biểu cảm. Biểu cảm buồn tự về bình thường sau ít giây. */
    say(text: string, options?: { tone?: MimiBubbleTone; mood?: MimiMood }): void;
    /** Bắn confetti (tự bỏ qua khi tắt hiệu ứng hoặc máy bật "giảm chuyển động"). */
    celebrate(): void;
    /**
     * Báo bé đã làm xong câu này. `choices` = các ô bé đã chạm theo thứ tự (cả lần sai). Khung ghi kết quả,
     * cộng sao rồi hiện nút Tiếp/Xong. Gọi đúng một lần cho mỗi câu.
     */
    finish(choices: number[], extra?: FinishExtra): void;
    /** Câu cuối của bài (trò tự có nút Tiếp/Xong dùng để đổi chữ). */
    isLast: boolean;
    /** Sang câu kế (hoặc ra màn Hoàn thành nếu là câu cuối). Chỉ trò `selfAdvance` (N2) tự gọi; các trò khác dùng nút Tiếp của khung. */
    next(): void;
};

/** Phần thêm của `finish`: sao tự tính (khi khác luật 3/2/1) và kết quả từng cặp (M1). */
export type FinishExtra = { stars?: number; pairs?: PairResult[] };

export type GameProps = { ctx: GameContext };

export type GameModule = { default: ComponentType<GameProps> };
