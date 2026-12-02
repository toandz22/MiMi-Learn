/** Công tắc Âm thanh và Hiệu ứng của màn chơi (đầu màn). Nhớ trong máy; không có thì mặc định bật. */
export type PlaySettings = { sound: boolean; fx: boolean };

export const DEFAULT_PLAY_SETTINGS: PlaySettings = { sound: true, fx: true };
const STORAGE_KEY = 'mimi.play.settings';

export function loadPlaySettings(storage: Pick<Storage, 'getItem'> | null = safeStorage()): PlaySettings {
    try {
        const raw = storage?.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_PLAY_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<PlaySettings>;

        return {
            sound: typeof parsed.sound === 'boolean' ? parsed.sound : DEFAULT_PLAY_SETTINGS.sound,
            fx: typeof parsed.fx === 'boolean' ? parsed.fx : DEFAULT_PLAY_SETTINGS.fx,
        };
    } catch {
        return DEFAULT_PLAY_SETTINGS;
    }
}

export function savePlaySettings(settings: PlaySettings, storage: Pick<Storage, 'setItem'> | null = safeStorage()): void {
    try {
        storage?.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
        // Không lưu được thì thôi; lần mở sau về mặc định.
    }
}

/** `localStorage` có thể ném lỗi chỉ khi truy cập (chế độ riêng tư, bị chặn). */
export function safeStorage(): Storage | null {
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
        return null;
    }
}

/** Mã ngẫu nhiên cho một lượt chơi. `crypto.randomUUID` không có ở ngữ cảnh không bảo mật nên có phương án dự phòng. */
export function newAttemptKey(): string {
    const c = typeof crypto !== 'undefined' ? crypto : undefined;
    if (c?.randomUUID) return c.randomUUID();

    const bytes = new Uint8Array(16);
    if (c?.getRandomValues) c.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);

    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
