import { useEffect, useState } from 'react';

/** true khi `ms` mili giây không có thao tác nào (Mimi ngủ sau 9 giây). Chạm bất kỳ → tỉnh. */
export function useIdle(ms: number, enabled = true): boolean {
    const [idle, setIdle] = useState(false);

    useEffect(() => {
        if (!enabled) {
            setIdle(false);

            return;
        }

        let timer: ReturnType<typeof setTimeout>;
        const arm = () => {
            clearTimeout(timer);
            setIdle(false);
            timer = setTimeout(() => setIdle(true), ms);
        };
        const events = ['pointerdown', 'keydown', 'touchstart'] as const;

        arm();
        events.forEach((name) => window.addEventListener(name, arm, { passive: true }));

        return () => {
            clearTimeout(timer);
            events.forEach((name) => window.removeEventListener(name, arm));
        };
    }, [ms, enabled]);

    return idle;
}
