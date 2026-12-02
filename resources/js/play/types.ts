import { type VoiceSettings } from '@/lib/speech';

/**
 * Kiểu dữ liệu của khung chạy trò chơi (P1.07). Khớp `App\Actions\Play\BuildPlayPage` ở máy chủ.
 * Gói này KHÔNG chứa đáp án rõ: mỗi câu chỉ có `salt` và `proof` (xem lib/proof.ts).
 */
export type GameCode = string;

export type PlayOption = {
    /** Mã từ (với N1: ô đúng là ô có `id === wordId`, nhưng máy bé chỉ biết qua `proof`). */
    id: number;
    imageUrl: string | null;
    /** Tên nghĩa nhỏ dưới hình. */
    label: string;
};

export type PlayQuestion = {
    /** "<trò>:<id từ>", ví dụ "N1:12". */
    id: string;
    game: GameCode;
    wordId: number;
    headword: string;
    ipa: string;
    meaningVi: string;
    options: PlayOption[];
    salt: string;
    proof: string;
};

export type PlayStudent = { id: number; name: string };

export type PlayPayload = {
    /** `preview` (D7): xem thử, không ghi attempt. */
    mode: 'play' | 'preview';
    title: string;
    wordCount: number;
    estimatedMinutes: number;
    questions: PlayQuestion[];
    assets: { images: string[] };
    voice: VoiceSettings;
    student: PlayStudent | null;
    /** Đường dẫn có `__KEY__` thay bằng khóa lượt chơi; null khi xem thử. */
    attemptEndpoint: string | null;
    allowReplay: boolean;
    supportedGames: string[];
};

/** Kết quả một câu: bé đã chạm lần lượt các ô `choices`. Máy chủ chấm lại từ đây. */
export type QuestionResult = {
    questionId: string;
    game: GameCode;
    wordId: number;
    choices: number[];
};
