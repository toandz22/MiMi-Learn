/**
 * Các từ cô đã chọn ở ngân hàng từ vựng (C1), giữ trong phiên soạn bài (sessionStorage của tab).
 * Chỉ lưu id và từ tiếng Anh (để thanh dưới cùng ghi "Đã chọn 3 từ: cat, dog, fish" dù đang lọc sang chủ đề khác).
 * Bước soạn bài (P1.08, D1) đọc `ids()` từ cùng kho này.
 *
 * Trình duyệt trong Zalo hoặc chế độ riêng tư có thể cấm sessionStorage: khi đó kho vẫn chạy trong bộ nhớ,
 * chỉ không sống qua việc tải lại trang.
 */
export type SelectedWord = { id: number; headword: string };

export const WORD_SELECTION_KEY = 'mimi.wordSelection.v1';
/** Chặn dữ liệu hỏng/quá to trong storage. */
const MAX_STORED = 200;

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type WordSelectionStore = {
    getSnapshot: () => readonly SelectedWord[];
    subscribe: (listener: () => void) => () => void;
    has: (id: number) => boolean;
    ids: () => number[];
    toggle: (word: SelectedWord) => void;
    remove: (id: number) => void;
    clear: () => void;
};

function parse(raw: string | null): SelectedWord[] {
    if (!raw) return [];

    try {
        const data: unknown = JSON.parse(raw);
        if (!Array.isArray(data)) return [];

        const seen = new Set<number>();
        const result: SelectedWord[] = [];
        for (const item of data) {
            if (typeof item !== 'object' || item === null) continue;
            const { id, headword } = item as Record<string, unknown>;
            if (typeof id !== 'number' || !Number.isInteger(id) || typeof headword !== 'string' || seen.has(id)) continue;
            seen.add(id);
            result.push({ id, headword: headword.slice(0, 100) });
            if (result.length >= MAX_STORED) break;
        }

        return result;
    } catch {
        return [];
    }
}

export function createWordSelectionStore(storage: StorageLike | null): WordSelectionStore {
    const listeners = new Set<() => void>();

    function read(): SelectedWord[] {
        try {
            return parse(storage?.getItem(WORD_SELECTION_KEY) ?? null);
        } catch {
            return [];
        }
    }

    // `snapshot` phải giữ nguyên tham chiếu giữa các lần đọc (useSyncExternalStore).
    let snapshot: readonly SelectedWord[] = read();

    function commit(next: SelectedWord[]) {
        snapshot = next;
        try {
            if (next.length === 0) storage?.removeItem(WORD_SELECTION_KEY);
            else storage?.setItem(WORD_SELECTION_KEY, JSON.stringify(next));
        } catch {
            // Không ghi được storage: vẫn giữ trong bộ nhớ.
        }
        listeners.forEach((listener) => listener());
    }

    return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },
        has: (id) => snapshot.some((word) => word.id === id),
        ids: () => snapshot.map((word) => word.id),
        toggle(word) {
            if (snapshot.some((item) => item.id === word.id)) {
                commit(snapshot.filter((item) => item.id !== word.id));
            } else if (snapshot.length < MAX_STORED) {
                commit([...snapshot, { id: word.id, headword: word.headword }]);
            }
        },
        remove(id) {
            if (snapshot.some((word) => word.id === id)) commit(snapshot.filter((word) => word.id !== id));
        },
        clear() {
            if (snapshot.length > 0) commit([]);
        },
    };
}

let shared: WordSelectionStore | null = null;

/** Kho dùng chung của trang (tạo lười để không đụng `window` khi render phía máy chủ). */
export function getWordSelection(): WordSelectionStore {
    if (!shared) {
        let storage: Storage | null = null;
        try {
            storage = typeof window !== 'undefined' ? window.sessionStorage : null;
        } catch {
            storage = null;
        }
        shared = createWordSelectionStore(storage);
    }

    return shared;
}

/** Chỉ cho test: bỏ kho dùng chung để tạo lại từ storage. */
export function resetWordSelectionForTests(): void {
    shared = null;
}
