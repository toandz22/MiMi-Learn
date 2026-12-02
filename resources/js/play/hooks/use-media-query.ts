import { useSyncExternalStore } from 'react';

/** Theo dõi media query (vd. màn rộng 1024px để Mimi to hơn). Máy chủ/không hỗ trợ → false. */
export function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (notify) => {
            if (typeof window === 'undefined' || !window.matchMedia) return () => undefined;
            const list = window.matchMedia(query);
            list.addEventListener('change', notify);

            return () => list.removeEventListener('change', notify);
        },
        () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false),
        () => false,
    );
}
