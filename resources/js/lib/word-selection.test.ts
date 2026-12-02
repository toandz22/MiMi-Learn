import { describe, expect, it, vi } from 'vitest';

import { createWordSelectionStore, WORD_SELECTION_KEY } from './word-selection';

function memoryStorage(initial: Record<string, string> = {}) {
    const data = new Map(Object.entries(initial));

    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
        data,
    };
}

describe('createWordSelectionStore', () => {
    it('chọn nhiều từ, bỏ chọn khi bấm lại, giữ thứ tự chọn', () => {
        const store = createWordSelectionStore(memoryStorage());

        store.toggle({ id: 3, headword: 'fish' });
        store.toggle({ id: 1, headword: 'cat' });
        store.toggle({ id: 2, headword: 'dog' });
        expect(store.getSnapshot().map((w) => w.headword)).toEqual(['fish', 'cat', 'dog']);
        expect(store.has(1)).toBe(true);

        store.toggle({ id: 1, headword: 'cat' });
        expect(store.ids()).toEqual([3, 2]);
        expect(store.has(1)).toBe(false);
    });

    it('giữ lựa chọn khi tạo lại kho từ cùng storage (đổi trang, tải lại)', () => {
        const storage = memoryStorage();
        createWordSelectionStore(storage).toggle({ id: 7, headword: 'apple' });

        const reopened = createWordSelectionStore(storage);
        expect(reopened.getSnapshot()).toEqual([{ id: 7, headword: 'apple' }]);
    });

    it('bỏ chọn hết thì xóa khỏi storage', () => {
        const storage = memoryStorage();
        const store = createWordSelectionStore(storage);
        store.toggle({ id: 1, headword: 'cat' });
        expect(storage.data.has(WORD_SELECTION_KEY)).toBe(true);

        store.clear();
        expect(store.getSnapshot()).toEqual([]);
        expect(storage.data.has(WORD_SELECTION_KEY)).toBe(false);
    });

    it('snapshot giữ nguyên tham chiếu khi không đổi và thông báo người nghe khi đổi', () => {
        const store = createWordSelectionStore(memoryStorage());
        const listener = vi.fn();
        const unsubscribe = store.subscribe(listener);

        const first = store.getSnapshot();
        store.clear(); // không có gì để xóa
        store.remove(99);
        expect(store.getSnapshot()).toBe(first);
        expect(listener).not.toHaveBeenCalled();

        store.toggle({ id: 1, headword: 'cat' });
        expect(listener).toHaveBeenCalledTimes(1);
        expect(store.getSnapshot()).not.toBe(first);

        unsubscribe();
        store.toggle({ id: 2, headword: 'dog' });
        expect(listener).toHaveBeenCalledTimes(1);
    });

    it('dữ liệu hỏng trong storage không làm hỏng kho', () => {
        for (const raw of ['không phải json', '{"a":1}', '[1,2,3]', '[{"id":"x","headword":"cat"}]', 'null']) {
            const store = createWordSelectionStore(memoryStorage({ [WORD_SELECTION_KEY]: raw }));
            expect(store.getSnapshot()).toEqual([]);
        }
    });

    it('bỏ phần tử sai kiểu và id trùng, giữ phần tử đúng', () => {
        const raw = JSON.stringify([
            { id: 1, headword: 'cat' },
            { id: 1, headword: 'cat-trùng' },
            { id: 'x', headword: 'sai' },
            { id: 2, headword: 5 },
            { id: 3, headword: 'dog' },
        ]);
        const store = createWordSelectionStore(memoryStorage({ [WORD_SELECTION_KEY]: raw }));
        expect(store.getSnapshot()).toEqual([
            { id: 1, headword: 'cat' },
            { id: 3, headword: 'dog' },
        ]);
    });

    it('storage không dùng được (Zalo, chế độ riêng tư) thì vẫn chạy trong bộ nhớ', () => {
        const broken = {
            getItem: () => {
                throw new Error('bị chặn');
            },
            setItem: () => {
                throw new Error('bị chặn');
            },
            removeItem: () => {
                throw new Error('bị chặn');
            },
        };

        const store = createWordSelectionStore(broken);
        store.toggle({ id: 1, headword: 'cat' });
        expect(store.ids()).toEqual([1]);

        expect(createWordSelectionStore(null).getSnapshot()).toEqual([]);
    });
});
