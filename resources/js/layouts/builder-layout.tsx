import { ToastProvider } from '@/components/mimi';
import { FlashToast } from '@/components/teacher/flash-toast';

/**
 * Khung các màn soạn bài D1–D8: toàn trang, KHÔNG có thanh bên (canvas vẽ thanh bước "Thoát · tên bài · 1–4 · Đã lưu nháp"
 * ở đầu trang thay cho thanh bên). Thanh bước do từng trang đặt bằng <ActivityStepBar />.
 */
export default function BuilderLayout({ children }: { children: React.ReactNode }) {
    return (
        <ToastProvider>
            <div className="bg-mimi-page text-mimi-text min-h-screen">{children}</div>
            <FlashToast />
        </ToastProvider>
    );
}
