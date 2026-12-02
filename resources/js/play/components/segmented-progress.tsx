import { cn } from '@/lib/utils';
import { progressSegments } from '../lib/session';

/** Thanh tiến độ trên cùng: mỗi câu một đoạn; đoạn đã xong màu xanh ngọc, chưa xong màu trắng (F4). */
export function SegmentedProgress({ total, done, label, valueText }: { total: number; done: number; label: string; valueText: string }) {
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-valuetext={valueText}
            className="flex h-3.5 w-full gap-1.5"
        >
            {progressSegments(total, done).map((isDone, i) => (
                <span
                    key={i}
                    data-done={isDone}
                    className={cn(
                        'border-mimi-pink-border rounded-mimi-pill h-full flex-1 border-2 transition-colors duration-300',
                        isDone ? 'border-mimi-teal bg-mimi-teal' : 'bg-white',
                    )}
                />
            ))}
        </div>
    );
}
