import { activities } from './vi/activities';
import { assignments } from './vi/assignments';
import { auth } from './vi/auth';
import { landing } from './vi/landing';
import { onboarding } from './vi/onboarding';
import { play } from './vi/play';
import { speech } from './vi/speech';
import { teacher } from './vi/teacher';
import { words } from './vi/words';

/**
 * File ngôn ngữ phía giao diện (mặc định tiếng Việt). Chữ hiển thị đặt ở đây, không rải chuỗi cứng trong component.
 * Chữ nội bộ của design system (aria-label...) vẫn ở `components/mimi/labels.ts`.
 */
export const lang = { activities, assignments, auth, landing, onboarding, play, speech, teacher, words } as const;

/** Thay {tên} trong câu bằng giá trị: fmt('Gửi tới {email}', { email: 'a@b.vn' }). */
export function fmt(text: string, values: Record<string, string>): string {
    return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
