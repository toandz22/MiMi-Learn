import { safeStorage } from './settings';

/**
 * Nhớ bé nào đã chọn ở F1 để mở lại link lần sau vẫn đúng tên (P1.12). Chỉ lưu id nội bộ của bé trên máy này,
 * không lưu tên. Khóa theo địa chỉ chọn bé của link (có token) nên mỗi link nhớ riêng; bé không còn trong lớp thì bỏ qua.
 */
const PREFIX = 'mimi.play.kid.';

/** Băm ngắn để khóa lưu trữ không chứa nguyên token. */
function hash(text: string): string {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;

    return (h >>> 0).toString(36);
}

export function loadRememberedKid(scope: string, storage: Pick<Storage, 'getItem'> | null = safeStorage()): number | null {
    try {
        const raw = storage?.getItem(PREFIX + hash(scope));
        const id = raw === null || raw === undefined ? NaN : Number(raw);

        return Number.isInteger(id) && id > 0 ? id : null;
    } catch {
        return null;
    }
}

export function rememberKid(scope: string, studentId: number, storage: Pick<Storage, 'setItem'> | null = safeStorage()): void {
    try {
        storage?.setItem(PREFIX + hash(scope), String(studentId));
    } catch {
        // Không nhớ được thì lần sau phụ huynh chọn lại.
    }
}

const PRIVACY_KEY = 'mimi.play.privacy';

/** Phụ huynh đã đồng ý thông báo quyền riêng tư trên máy này chưa. Không lưu được (chế độ riêng tư) thì hỏi lại mỗi lần. */
export function hasAgreedPrivacy(storage: Pick<Storage, 'getItem'> | null = safeStorage()): boolean {
    try {
        return storage?.getItem(PRIVACY_KEY) === '1';
    } catch {
        return false;
    }
}

export function agreePrivacy(storage: Pick<Storage, 'setItem'> | null = safeStorage()): void {
    try {
        storage?.setItem(PRIVACY_KEY, '1');
    } catch {
        // Hỏi lại lần sau.
    }
}
