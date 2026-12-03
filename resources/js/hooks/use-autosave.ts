import { useEffect, useRef, useSyncExternalStore } from 'react';

import { type Autosave, createAutosave, createJsonPatchSender, type SaveStatus } from '@/lib/autosave';

/**
 * Lưu nháp tự động tới `url` (PATCH JSON). Rời trang thì gửi nốt phần đang chờ. Đang lưu hoặc lỗi mà cô đóng tab
 * thì trình duyệt hỏi lại một lần, để cô không mất thay đổi.
 */
export function useAutosave<TPatch extends object>(url: string): { autosave: Autosave<TPatch>; status: SaveStatus } {
    const ref = useRef<Autosave<TPatch> | null>(null);
    ref.current ??= createAutosave<TPatch>({ send: createJsonPatchSender(url) });
    const autosave = ref.current;

    const status = useSyncExternalStore(autosave.subscribe, autosave.getStatus, () => 'idle' as SaveStatus);

    useEffect(() => {
        const guard = (event: BeforeUnloadEvent) => {
            if (autosave.getStatus() === 'saving' || autosave.getStatus() === 'error') {
                event.preventDefault();
            }
        };
        window.addEventListener('beforeunload', guard);

        return () => {
            window.removeEventListener('beforeunload', guard);
            void autosave.flush();
        };
    }, [autosave]);

    return { autosave, status };
}
