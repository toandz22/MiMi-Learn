import { auth } from './vi/auth';

/**
 * File ngôn ngữ phía giao diện (mặc định tiếng Việt). Chữ hiển thị đặt ở đây, không rải chuỗi cứng trong component.
 * Chữ nội bộ của design system (aria-label...) vẫn ở `components/mimi/labels.ts`.
 */
export const lang = { auth } as const;

/** Thay {tên} trong câu bằng giá trị: fmt('Gửi tới {email}', { email: 'a@b.vn' }). */
export function fmt(text: string, values: Record<string, string>): string {
    return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
