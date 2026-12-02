import { useSyncExternalStore } from 'react';

import { getWordSelection, type SelectedWord, type WordSelectionStore } from '@/lib/word-selection';

const empty: readonly SelectedWord[] = [];

/** Các từ cô đã chọn (giữ trong phiên soạn bài) và hàm chọn/bỏ chọn. Dùng chung ở C1, C2 và bước chọn từ của D1. */
export function useWordSelection(): { selected: readonly SelectedWord[]; store: WordSelectionStore } {
    const store = getWordSelection();
    const selected = useSyncExternalStore(store.subscribe, store.getSnapshot, () => empty);

    return { selected, store };
}
