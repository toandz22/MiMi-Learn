import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Thẻ số của E4/E5: nhãn xám 15px, số 34px đậm (canvas E4, E5). */
export function ResultStat({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
    return (
        <div className={cn('shadow-mimi-lift border-mimi-pink-border rounded-3xl border-2 bg-white p-[18px]', className)}>
            <div className="text-mimi-text-muted text-[15px] font-bold">{label}</div>
            <div className="mt-1 text-[34px] leading-tight font-extrabold">{children}</div>
        </div>
    );
}
