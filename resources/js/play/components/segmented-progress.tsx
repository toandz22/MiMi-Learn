import { cn } from '@/lib/utils';
import { progressSegments } from '../lib/session';

/** Thanh tiến độ: mỗi câu một đoạn; đoạn đã xong xanh ngọc, chưa xong trắng (F4; 12px điện thoại, 16px laptop). */
export function SegmentedProgress({ total, done, label, valueText }: { total: number; done: number; label: string; valueText: string }) {
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-valuetext={valueText}
            className="flex h-3 w-full gap-1.5 lg:h-4 lg:gap-2"
        >
            {progressSegments(total, done).map((isDone, i) => (
                <span
                    key={i}
                    data-done={isDone}
                    className={cn(
                        'h-full flex-1 rounded-md shadow-[inset_0_2px_0_rgb(0_0_0/0.08)] transition-colors duration-[400ms] lg:rounded-lg',
                        isDone ? 'bg-mimi-teal' : 'bg-white',
                    )}
                />
            ))}
        </div>
    );
}
