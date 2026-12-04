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

/** M1: một cặp trong vòng ghép. Dấu băm riêng từng cặp (xem lib/proof.ts `isCorrectPair`). */
export type PlayPair = {
    wordId: number;
    headword: string;
    ipa: string;
    meaningVi: string;
    proof: string;
};

/**
 * Một "câu" của bài. Hình dạng theo trò (xem `App\Support\Play\QuestionCatalog`):
 * - N1 Nghe và chạm: `options` là hình; L1 Trắc nghiệm chữ: `options` là chữ (nghĩa tiếng Việt, `imageUrl` null);
 * - M6 Đúng hay sai: `imageUrl` là hình của từ đúng, `shownWord` là từ hiện cạnh hình; lựa chọn 1 = Đúng, 0 = Sai;
 * - M1 Ghép cặp: `pairs` là các từ của vòng, `options` là các hình (id hình = id từ), đã xáo;
 * - N2 Thẻ học từ: `imageUrl`, `headword`, `ipa`, `meaningVi` cho hai mặt thẻ; không chấm.
 */
export type PlayQuestion = {
    /** "<trò>:<id từ đầu tiên>", ví dụ "N1:12". */
    id: string;
    game: GameCode;
    wordId: number;
    headword: string;
    ipa: string;
    meaningVi: string;
    options: PlayOption[];
    salt: string;
    proof: string;
    imageUrl?: string | null;
    shownWord?: string;
    pairs?: PlayPair[];
};

export type PlayStudent = { id: number; name: string };

/**
 * Style của màn chơi (P1.10). `current` là style đang dùng (bé đã chọn lần trước nếu còn được bật, không thì mặc định cô đặt);
 * `allowed` là tập bé được chọn; `canChoose` = chip "Phong cách" ở F3 hiện. `saveEndpoint` null = không nhớ lựa chọn (xem thử, chưa chọn bé).
 */
export type PlayStyleInfo = {
    default: string;
    current: string;
    allowed: string[];
    canChoose: boolean;
    saveEndpoint: string | null;
};

export type PlayPayload = {
    /** `preview` (D7): xem thử, không ghi attempt. */
    mode: 'play' | 'preview';
    title: string;
    wordCount: number;
    estimatedMinutes: number;
    questions: PlayQuestion[];
    assets: { images: string[] };
    voice: VoiceSettings;
    /** Cài đặt của bài mà màn chơi dùng (D6). `sound: false` = cô tắt âm thanh: màn chơi bắt đầu ở chế độ tắt tiếng. */
    settings?: { sound: boolean };
    /** Không có (gói cũ) = chỉ style mặc định Mimi, không cho chọn. */
    style?: PlayStyleInfo;
    student: PlayStudent | null;
    /** F1: nơi lấy tên lớp và danh sách bé (không nằm trong HTML). Không có hoặc null (xem thử, gói cũ) = bỏ qua F1. */
    rosterEndpoint?: string | null;
    /** F1: nơi báo máy chủ phụ huynh đã chọn bé nào (máy chủ trả style bé đó đã nhớ). null khi xem thử. */
    studentEndpoint?: string | null;
    /** P1.15: nơi báo lỗi âm thanh về máy chủ (chỉ loại lỗi, không dữ liệu cá nhân). null/không có (xem thử, gói cũ) = không báo. */
    eventsEndpoint?: string | null;
    /** Hạn làm bài hiển thị cho phụ huynh ("dd/MM/yyyy"), null nếu không có. */
    dueOn?: string | null;
    /** Đường dẫn có `__KEY__` thay bằng khóa lượt chơi; null khi xem thử. */
    attemptEndpoint: string | null;
    /** F9: cổng phụ huynh. `enabled` = cô bật "Cho phụ huynh xem kết quả"; null khi xem thử. */
    parent?: { enabled: boolean; resultsEndpoint: string } | null;
    allowReplay: boolean;
    supportedGames: string[];
};

/** Kết quả của một từ trong vòng ghép cặp (M1): các hình bé đã chạm khi từ này đang được chọn. */
export type PairResult = { wordId: number; choices: number[] };

/**
 * Kết quả một câu: bé đã chạm lần lượt các ô `choices`. Máy chủ chấm lại từ đây.
 * M1 có thêm `pairs` (mỗi từ một dòng kết quả). `stars` do trò tính khi khác luật mặc định 3/2/1.
 */
export type QuestionResult = {
    questionId: string;
    game: GameCode;
    wordId: number;
    choices: number[];
    pairs?: PairResult[];
    stars?: number;
};

/** F1: một bé trong danh sách lớp. */
export type RosterStudent = PlayStudent;

export type Roster = { classroomName: string; students: RosterStudent[] };

/** F9: một từ con nên ôn thêm. */
export type ReviewWord = { wordId: number; headword: string; ipa: string; meaningVi: string; imageUrl: string | null };

/** F9: kết quả một lượt chơi cho phụ huynh. `total` = 0 khi bài chỉ có trò không chấm điểm. */
export type ParentResults = { score: number; total: number; durationSec: number; review: ReviewWord[] };
