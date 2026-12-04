/**
 * Sao chép chữ vào clipboard, có dự phòng khi trình duyệt chặn (E2): trình duyệt trong Zalo, HTTP không phải localhost,
 * hoặc người dùng từ chối quyền. Trả `true` nếu chép được; `false` thì nơi gọi báo cô bấm giữ để chép tay.
 */
export async function copyText(text: string): Promise<boolean> {
    try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);

            return true;
        }
    } catch {
        // Bị chặn: thử cách cũ bên dưới.
    }

    return legacyCopy(text);
}

/** Cách cũ: ô nhập ẩn + `document.execCommand('copy')`. Chạy được cả khi `navigator.clipboard` không có. */
function legacyCopy(text: string): boolean {
    if (typeof document === 'undefined') return false;

    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.setAttribute('aria-hidden', 'true');
    // Ngoài màn hình, cỡ chữ 16px để iOS không tự phóng to khi focus.
    Object.assign(field.style, { position: 'fixed', top: '0', left: '-9999px', fontSize: '16px', opacity: '0' });
    document.body.appendChild(field);

    try {
        field.focus();
        field.select();
        field.setSelectionRange(0, text.length);

        return typeof document.execCommand === 'function' && document.execCommand('copy');
    } catch {
        return false;
    } finally {
        document.body.removeChild(field);
    }
}

/** Bôi đen nội dung một phần tử để cô tự bấm giữ và chép khi cả hai cách trên đều bị chặn. */
export function selectContents(element: HTMLElement | null): void {
    if (!element || typeof window === 'undefined') return;

    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
}
