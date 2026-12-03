/**
 * Lưu nháp tự động (D6): gom các thay đổi liên tiếp rồi gửi một lần sau khi cô ngừng chạm một lúc.
 * Mỗi lần gửi là phần vừa đổi (gộp nông); không bao giờ có hai yêu cầu chạy cùng lúc, phần đổi trong lúc đang gửi
 * được gửi ngay sau đó, nên thứ tự luôn đúng. `flush()` gửi ngay (dùng trước khi chuyển trang).
 */
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type Autosave<TPatch extends object> = {
    queue: (patch: Partial<TPatch>) => void;
    /** Gửi ngay phần đang chờ. Trả true nếu mọi thứ đã lưu xong, false nếu có lỗi. */
    flush: () => Promise<boolean>;
    getStatus: () => SaveStatus;
    subscribe: (listener: () => void) => () => void;
    dispose: () => void;
};

type Options<TPatch extends object, TResult> = {
    send: (patch: Partial<TPatch>) => Promise<TResult>;
    onSaved?: (result: TResult) => void;
    delayMs?: number;
};

export function createAutosave<TPatch extends object, TResult = unknown>({
    send,
    onSaved,
    delayMs = 700,
}: Options<TPatch, TResult>): Autosave<TPatch> {
    let pending: Partial<TPatch> | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let running: Promise<boolean> | null = null;
    let status: SaveStatus = 'idle';
    let disposed = false;
    const listeners = new Set<() => void>();

    function setStatus(next: SaveStatus) {
        if (status === next) return;
        status = next;
        listeners.forEach((listener) => listener());
    }

    function clearTimer() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }
    }

    function run(): Promise<boolean> {
        if (running) return running;

        running = (async () => {
            let ok = true;
            while (pending !== null && !disposed) {
                const patch = pending;
                pending = null;
                setStatus('saving');
                try {
                    const result = await send(patch);
                    if (!disposed) onSaved?.(result);
                } catch {
                    // Giữ lại phần chưa gửi được để lần sau gửi cùng phần mới; không thử lặp vô hạn.
                    pending = { ...patch, ...(pending as Partial<TPatch> | null) };
                    ok = false;
                    break;
                }
            }
            if (!disposed) setStatus(ok ? 'saved' : 'error');
            running = null;

            return ok;
        })();

        return running;
    }

    return {
        queue(patch) {
            pending = { ...pending, ...patch };
            clearTimer();
            timer = setTimeout(() => {
                timer = null;
                void run();
            }, delayMs);
            // Hiện "Đang lưu…" ngay khi cô đổi, không đợi hết thời gian chờ.
            setStatus('saving');
        },
        async flush() {
            clearTimer();
            if (pending === null && running === null) return status !== 'error';

            return run();
        },
        getStatus: () => status,
        subscribe(listener) {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },
        dispose() {
            disposed = true;
            clearTimer();
            listeners.clear();
        },
    };
}

/** Gửi PATCH JSON kèm mã CSRF (cookie XSRF-TOKEN của Laravel). Lỗi 4xx/5xx ném ra để autosave báo lỗi. */
export function createJsonPatchSender<TResult>(url: string): (patch: object) => Promise<TResult> {
    return async (patch) => {
        const token = document.cookie
            .split('; ')
            .find((part) => part.startsWith('XSRF-TOKEN='))
            ?.slice('XSRF-TOKEN='.length);
        const response = await fetch(url, {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
            },
            body: JSON.stringify(patch),
        });
        if (!response.ok) throw new Error(`save failed: ${response.status}`);

        return (await response.json()) as TResult;
    };
}
