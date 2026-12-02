/**
 * Nhớ địa chỉ danh sách từ (kèm bộ lọc và trang) để nút "Quay lại danh sách" ở C2 về đúng chỗ cô đang lọc.
 * Chỉ nhận đường dẫn bắt đầu bằng `/words` cùng nguồn; không tin dữ liệu lạ trong storage.
 */
const KEY = 'mimi.wordList.last.v1';

export function rememberWordListUrl(pathAndQuery: string): void {
    try {
        window.sessionStorage.setItem(KEY, pathAndQuery);
    } catch {
        // Storage bị chặn: về danh sách không lọc.
    }
}

export function recallWordListUrl(fallback: string): string {
    try {
        const value = window.sessionStorage.getItem(KEY);
        if (value !== null && /^\/words(\?[^#\s]*)?$/.test(value)) return value;
    } catch {
        // Bỏ qua.
    }

    return fallback;
}
