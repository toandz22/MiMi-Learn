import { type MimiBubbleTone, type MimiMood } from '@/components/mimi';
import { lang } from '@/lang';

type AuthMimiInput = {
    /** Lời chào lúc chưa làm gì (mặc định theo từng màn). */
    greeting: string;
    processing: boolean;
    hasErrors: boolean;
    /** Form đã điền đủ, sẵn sàng gửi (chỉ màn đăng ký dùng). */
    ready?: boolean;
    /** Đã gửi xong (màn quên mật khẩu). */
    done?: boolean;
};

export type AuthMimi = { mood: MimiMood; bubble: string; bubbleTone: MimiBubbleTone };

/**
 * Chọn biểu cảm và lời thoại của Mimi theo trạng thái form ở các màn vào hệ thống.
 * Thứ tự ưu tiên: đã gửi > đang gửi > có lỗi > sẵn sàng > chờ.
 */
export function authMimi({ greeting, processing, hasErrors, ready = false, done = false }: AuthMimiInput): AuthMimi {
    const t = lang.auth.mimi;

    if (done) return { mood: 'happy', bubble: t.sent, bubbleTone: 'correct' };
    if (processing) return { mood: 'cheer', bubble: t.working, bubbleTone: 'default' };
    if (hasErrors) return { mood: 'sad', bubble: t.oops, bubbleTone: 'wrong' };
    if (ready) return { mood: 'happy', bubble: t.ready, bubbleTone: 'correct' };

    return { mood: 'idle', bubble: greeting, bubbleTone: 'default' };
}
