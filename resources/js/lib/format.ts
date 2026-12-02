const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** 2026-12-02T10:00:00+00:00 -> 02/12/2026 (giờ của trình duyệt). */
export function formatDate(iso: string): string {
    return dateFormat.format(new Date(iso));
}
