import { type ReactNode } from 'react';

/** Hộp thông báo thành công (xanh ngọc nhạt), đọc được bằng trình đọc màn hình (role="status"). */
export default function AuthNotice({ children }: { children: ReactNode }) {
    return (
        <p role="status" className="bg-mimi-teal-50 text-mimi-teal-ink rounded-mimi-field px-4 py-3 text-base font-bold">
            {children}
        </p>
    );
}
