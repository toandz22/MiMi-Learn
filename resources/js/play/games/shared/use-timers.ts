import { useCallback, useEffect, useRef } from 'react';

/** Hẹn giờ có tự dọn khi trò bị gỡ (chuyển câu). Trả về hàm `later(fn, ms)`. */
export function useTimers() {
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => {
        const pending = timers.current;

        return () => pending.forEach(clearTimeout);
    }, []);

    return useCallback((fn: () => void, ms: number) => {
        timers.current.push(setTimeout(fn, ms));
    }, []);
}
