import { useEffect } from 'react';

import { Button } from '@/components/mimi/button';
import { lang } from '@/lang';

/**
 * Hỏi lại trước khi thoát bài (spec F: "không thoát nhầm"). Hộp nhỏ tự dựng, không dùng Radix để giữ gói của bé nhẹ.
 * Nút "Chơi tiếp" được focus sẵn nên bé lỡ chạm X rồi chạm tiếp vẫn ở lại bài; phím Esc cũng đóng hộp.
 */
export function ExitConfirm({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
    const text = lang.play.exitConfirm;

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onStay();
        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [onStay]);

    return (
        <div className="bg-mimi-ink/40 fixed inset-0 z-40 grid place-items-center p-5">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="exit-confirm-title"
                className="shadow-mimi-pop flex w-full max-w-[360px] flex-col gap-4 rounded-[28px] bg-white p-6 text-center"
            >
                <h2 id="exit-confirm-title" className="text-mimi-text text-2xl font-extrabold">
                    {text.title}
                </h2>
                <p className="text-mimi-text-muted text-base font-semibold">{text.body}</p>
                <div className="flex flex-col gap-3">
                    <Button autoFocus onClick={onStay}>
                        {text.stay}
                    </Button>
                    <Button variant="outline" onClick={onLeave}>
                        {text.leave}
                    </Button>
                </div>
            </div>
        </div>
    );
}
