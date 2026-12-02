/**
 * Hàng đợi gửi kết quả về máy chủ, chịu được mất mạng (P1.07).
 *
 * Mỗi lần có tiến triển, khung gọi `save(key, endpoint, body)` với TOÀN BỘ trạng thái lượt chơi (không phải phần
 * thay đổi). Nhờ vậy gửi lại, gửi trùng, hay gửi sai thứ tự đều cho cùng một kết quả ở máy chủ (PUT idempotent).
 * Bản chưa gửi được giữ trong localStorage: bé tắt trang giữa chừng thì lần mở sau vẫn gửi bù (`resume`).
 * Chỉ lưu mã từ và lựa chọn; KHÔNG lưu tên bé.
 */
export type AttemptBody = {
    student_id: number;
    finished: boolean;
    duration_sec: number;
    answers: { game: string; word_id: number; choices: number[] }[];
};

/** ok: xong. retry: lỗi tạm (mất mạng, 5xx, 429) thì thử lại. reject: máy chủ từ chối hẳn (4xx) thì bỏ, không thử mãi. */
export type SendOutcome = 'ok' | 'retry' | 'reject';

export type SyncStatus = 'idle' | 'sending' | 'waiting' | 'rejected';

type Pending = { endpoint: string; body: AttemptBody; version: number };

export type AnswerSyncDeps = {
    send: (endpoint: string, body: AttemptBody) => Promise<SendOutcome>;
    storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
    /** Thời gian chờ (ms) giữa các lần thử lại; lần cuối lặp mãi. Mặc định 1s, 2s, 4s, 8s rồi 10s. */
    backoffMs?: number[];
};

export type AnswerSync = {
    save(key: string, endpoint: string, body: AttemptBody): void;
    /** Nạp các bản còn tồn trong localStorage (lần mở trang trước chưa gửi xong) và gửi. */
    resume(): void;
    /** Thử gửi ngay (khi có mạng lại, khi trang hiện lại). */
    flush(): void;
    hasPending(): boolean;
    getStatus(): SyncStatus;
    subscribe(listener: () => void): () => void;
    dispose(): void;
};

export const PENDING_STORAGE_KEY = 'mimi.play.pending';
const DEFAULT_BACKOFF = [1000, 2000, 4000, 8000, 10000];

export function createAnswerSync(deps: AnswerSyncDeps): AnswerSync {
    const backoff = deps.backoffMs ?? DEFAULT_BACKOFF;
    const pending = new Map<string, Pending>();
    const listeners = new Set<() => void>();
    let status: SyncStatus = 'idle';
    let version = 0;
    let running = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    const setStatus = (next: SyncStatus) => {
        if (next === status) return;
        status = next;
        listeners.forEach((listener) => listener());
    };

    function persist() {
        try {
            if (pending.size === 0) deps.storage?.removeItem(PENDING_STORAGE_KEY);
            else deps.storage?.setItem(PENDING_STORAGE_KEY, JSON.stringify(Object.fromEntries(pending)));
        } catch {
            // localStorage đầy, bị chặn (chế độ riêng tư): vẫn gửi bình thường, chỉ mất khả năng gửi bù sau khi tắt trang.
        }
    }

    function schedule(delay: number) {
        if (disposed) return;
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => void run(), delay);
    }

    async function run() {
        if (running || disposed) return;
        running = true;
        if (timer) clearTimeout(timer);
        timer = null;

        try {
            let needRetry = false;

            for (const [key, item] of [...pending]) {
                setStatus('sending');
                let outcome: SendOutcome;
                try {
                    outcome = await deps.send(item.endpoint.replace('__KEY__', key), item.body);
                } catch {
                    outcome = 'retry';
                }

                const current = pending.get(key);
                if (outcome === 'retry') {
                    needRetry = true;
                } else if (current && current.version === item.version) {
                    // Chỉ xóa khi chưa có bản mới hơn chen vào lúc đang gửi; có thì vòng sau gửi tiếp bản mới.
                    pending.delete(key);
                    if (outcome === 'reject') setStatus('rejected');
                }
                persist();
            }

            if (needRetry) {
                setStatus('waiting');
                schedule(backoff[Math.min(failures, backoff.length - 1)]);
                failures += 1;
            } else {
                failures = 0;
                if (pending.size > 0) schedule(0);
                else if (status !== 'rejected') setStatus('idle');
            }
        } finally {
            running = false;
        }
    }

    return {
        save(key, endpoint, body) {
            pending.set(key, { endpoint, body, version: ++version });
            persist();
            // Đang chờ thử lại thì gửi ngay (có thể mạng đã có lại); đang gửi thì vòng chạy sẽ thấy bản mới.
            failures = 0;
            void run();
        },
        resume() {
            try {
                const raw = deps.storage?.getItem(PENDING_STORAGE_KEY);
                const stored = raw ? (JSON.parse(raw) as Record<string, Pending>) : {};
                for (const [key, item] of Object.entries(stored)) {
                    if (!pending.has(key) && item?.endpoint && item.body) pending.set(key, { ...item, version: ++version });
                }
            } catch {
                // Dữ liệu hỏng: bỏ qua, không làm hỏng việc chơi.
            }
            if (pending.size > 0) void run();
        },
        flush() {
            if (pending.size > 0) {
                failures = 0;
                void run();
            }
        },
        hasPending: () => pending.size > 0,
        getStatus: () => status,
        subscribe(listener) {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
        dispose() {
            disposed = true;
            if (timer) clearTimeout(timer);
            listeners.clear();
        },
    };
}

/** Gửi thật bằng fetch. Mất mạng, quá 8 giây, 408, 429, 5xx → thử lại; 4xx khác → từ chối. */
export function createFetchSender(timeoutMs = 8000): AnswerSyncDeps['send'] {
    return async (endpoint, body) => {
        const controller = new AbortController();
        const abort = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(body),
                signal: controller.signal,
                credentials: 'same-origin',
                // Không để Referer mang token đi nơi khác (link lớp nằm trong URL).
                referrerPolicy: 'no-referrer',
            });

            if (response.ok) return 'ok';
            if (response.status === 408 || response.status === 429 || response.status >= 500) return 'retry';

            return 'reject';
        } catch {
            return 'retry';
        } finally {
            clearTimeout(abort);
        }
    };
}
