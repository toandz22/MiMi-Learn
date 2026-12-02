import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { mimiLabels } from './labels';

export type ToastTone = 'info' | 'success' | 'error';

export type ToastOptions = {
    title: string;
    description?: string;
    tone?: ToastTone;
    /** Mili giây trước khi tự đóng. 0 = không tự đóng. Mặc định 4000. */
    duration?: number;
};

type ToastItem = Required<Pick<ToastOptions, 'title' | 'tone' | 'duration'>> & Pick<ToastOptions, 'description'> & { id: number };

type ToastContextValue = {
    toast: (options: ToastOptions) => number;
    dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast phải nằm trong <ToastProvider>.');
    }
    return context;
}

const toneStyles: Record<ToastTone, { box: string; icon: ReactNode }> = {
    info: {
        box: 'border-mimi-pink-border bg-white text-mimi-text',
        icon: <Info aria-hidden="true" className="text-mimi-link size-6 shrink-0" />,
    },
    success: {
        box: 'border-mimi-teal bg-mimi-teal-50 text-mimi-teal-ink',
        icon: <CircleCheck aria-hidden="true" className="text-mimi-teal-ink size-6 shrink-0" />,
    },
    error: {
        box: 'border-mimi-wrong bg-mimi-wrong-bg text-mimi-wrong-ink',
        icon: <CircleAlert aria-hidden="true" className="text-mimi-wrong size-6 shrink-0" />,
    },
};

export function ToastProvider({ children, dismissLabel = mimiLabels.dismissToast }: { children: ReactNode; dismissLabel?: string }) {
    const [items, setItems] = useState<ToastItem[]>([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id: number) => {
        setItems((current) => current.filter((item) => item.id !== id));
    }, []);

    const toast = useCallback((options: ToastOptions) => {
        const id = nextId.current++;
        setItems((current) => [
            ...current,
            { id, title: options.title, description: options.description, tone: options.tone ?? 'info', duration: options.duration ?? 4000 },
        ]);
        return id;
    }, []);

    const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            {/* Vùng thông báo cố định, cạnh dưới màn hình. Lỗi dùng role="alert" (đọc ngay), còn lại role="status". */}
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-3 p-4">
                {items.map((item) => (
                    <ToastView key={item.id} item={item} dismiss={dismiss} dismissLabel={dismissLabel} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastView({ item, dismiss, dismissLabel }: { item: ToastItem; dismiss: (id: number) => void; dismissLabel: string }) {
    useEffect(() => {
        if (item.duration <= 0) return;
        const timer = setTimeout(() => dismiss(item.id), item.duration);
        return () => clearTimeout(timer);
    }, [item.id, item.duration, dismiss]);

    const style = toneStyles[item.tone];

    return (
        <div
            role={item.tone === 'error' ? 'alert' : 'status'}
            data-tone={item.tone}
            className={cn(
                'animate-mimi-toast rounded-mimi-tile shadow-mimi-card pointer-events-auto flex w-full max-w-md items-start gap-3 border-2 p-4',
                style.box,
            )}
        >
            {style.icon}
            <div className="flex-1">
                <p className="font-extrabold">{item.title}</p>
                {item.description && <p className="mt-0.5 text-sm">{item.description}</p>}
            </div>
            <button
                type="button"
                aria-label={dismissLabel}
                onClick={() => dismiss(item.id)}
                className="mimi-focus -m-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-black/5"
            >
                <X aria-hidden="true" className="size-5" strokeWidth={3} />
            </button>
        </div>
    );
}
