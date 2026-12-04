const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** 2026-12-02T10:00:00+00:00 -> 02/12/2026 (giờ của trình duyệt). */
export function formatDate(iso: string): string {
    return dateFormat.format(new Date(iso));
}

/** 220 -> "3:40" (phút:giây, như cột Thời gian ở E4/E5). */
export function formatDuration(seconds: number): string {
    const safe = Math.max(0, Math.round(seconds));

    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}
