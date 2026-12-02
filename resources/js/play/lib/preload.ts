/**
 * Tải trước hình của bài để vào câu là hiện ngay (mạng yếu, máy yếu). Không bao giờ chặn mãi:
 * quá `timeoutMs` thì coi như xong, hình nào chưa tải sẽ tải tiếp khi hiện (trình duyệt tự lo).
 * Âm thanh Phase 1 là giọng đọc của trình duyệt (speechSynthesis) nên chưa có file âm để tải; khi có file
 * (ghi âm của cô, giọng AI) thì thêm vào đây.
 */
export type PreloadResult = { loaded: number; failed: number; timedOut: boolean };

export function preloadImages(
    urls: readonly string[],
    options: { timeoutMs?: number; onProgress?: (done: number, total: number) => void } = {},
): Promise<PreloadResult> {
    const unique = [...new Set(urls)].filter(Boolean);
    const total = unique.length;
    const timeoutMs = options.timeoutMs ?? 8000;

    if (total === 0 || typeof Image === 'undefined') return Promise.resolve({ loaded: 0, failed: 0, timedOut: false });

    return new Promise((resolve) => {
        let done = 0;
        let loaded = 0;
        let failed = 0;
        let finished = false;

        const finish = (timedOut: boolean) => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            resolve({ loaded, failed, timedOut });
        };
        const timer = setTimeout(() => finish(true), timeoutMs);

        const settle = (ok: boolean) => {
            if (ok) loaded += 1;
            else failed += 1;
            done += 1;
            options.onProgress?.(done, total);
            if (done >= total) finish(false);
        };

        for (const url of unique) {
            const img = new Image();
            img.onload = () => settle(true);
            img.onerror = () => settle(false);
            img.decoding = 'async';
            img.src = url;
        }
    });
}
