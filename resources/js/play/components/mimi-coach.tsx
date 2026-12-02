import { type MimiBubbleTone, type MimiMood } from '@/components/mimi/mimi-mascot';
import { lang } from '@/lang';
import { cn } from '@/lib/utils';
import { PlayMimi } from './play-mimi';

export type Coach = { mood: MimiMood; tone: MimiBubbleTone; text: string };

type Tone = { box: string; tailDown: string; tailLeft: string };

// Nền và chữ bong bóng theo canvas: trắng/tím đậm; đúng xanh ngọc nhạt; sai đỏ nhạt.
const TONES: Record<MimiBubbleTone, Tone> = {
    default: { box: 'bg-white text-mimi-ink', tailDown: 'border-t-white', tailLeft: 'border-r-white' },
    correct: { box: 'bg-mimi-teal-50 text-mimi-teal-ink', tailDown: 'border-t-mimi-teal-50', tailLeft: 'border-r-mimi-teal-50' },
    wrong: { box: 'bg-mimi-wrong-bg text-mimi-wrong-ink', tailDown: 'border-t-mimi-wrong-bg', tailLeft: 'border-r-mimi-wrong-bg' },
};

export type MimiCoachProps = {
    coach: Coach;
    animated: boolean;
    /** Chạm Mimi (chào, đánh thức...). */
    onTap?: () => void;
    /**
     * `above`: bong bóng nằm TRÊN Mimi, đuôi chỉ xuống (F3, và cột trái của F4 laptop).
     * `beside`: Mimi bên trái, bong bóng bên phải có đuôi chỉ về Mimi (F4 điện thoại, ở đáy màn).
     */
    layout: 'above' | 'beside';
    /** Cạnh khung Mimi (px). */
    size: number;
    /** Ẩn bong bóng (F8 chỉ có Mimi nhảy). */
    hideBubble?: boolean;
    /** Class thêm cho bong bóng (đổi cỡ chữ, màu chữ theo màn). */
    bubbleClassName?: string;
    /** Mimi nhảy liên tục (F8). */
    dance?: boolean;
};

/**
 * Mimi và bong bóng thoại. Một component, hai cách đặt theo canvas; màn gọi chọn `layout` và `size` theo khung
 * (điện thoại / laptop) nên không có hai bản code riêng. Bong bóng có `role="status"` để trình đọc màn hình đọc lời Mimi.
 */
export function MimiCoach({ coach, animated, onTap, layout, size, hideBubble = false, bubbleClassName, dance = false }: MimiCoachProps) {
    const tone = TONES[coach.tone];
    const beside = layout === 'beside';

    const mimi = (
        <button
            type="button"
            onClick={onTap}
            tabIndex={onTap ? 0 : -1}
            aria-label={onTap ? lang.play.mimiTapLabel : undefined}
            className={cn(
                'mimi-focus relative block shrink-0 rounded-full',
                onTap ? 'cursor-pointer' : 'cursor-default',
                dance && animated && 'animate-mimi-dance',
            )}
            data-testid="mimi-button"
        >
            {!beside && !hideBubble && (
                <span
                    aria-hidden="true"
                    className="bg-mimi-ink/12 absolute bottom-[-4px] left-1/2 h-[22px] -translate-x-1/2 rounded-[50%] lg:h-[26px]"
                    style={{ width: size * 0.6 }}
                />
            )}
            <PlayMimi mood={coach.mood} size={size} animated={animated} />
        </button>
    );

    const bubble = hideBubble ? null : (
        <div role="status" aria-live="polite" className={beside ? 'mb-4 min-w-0 flex-1' : 'w-full'}>
            <p
                key={`${coach.tone}:${coach.text}`}
                data-slot="mimi-bubble"
                data-tone={coach.tone}
                className={cn(
                    'relative font-extrabold shadow-[0_4px_0_rgb(143_45_95/0.18),0_10px_16px_-6px_rgb(143_45_95/0.18)]',
                    animated && 'animate-mimi-bubble',
                    tone.box,
                    beside
                        ? 'rounded-[22px] px-3.5 py-2.5 text-base leading-[1.3]'
                        : 'rounded-[26px] px-5 py-3 text-center text-[22px] lg:rounded-[28px] lg:px-[22px] lg:py-4 lg:text-[21px] lg:leading-[1.3]',
                    bubbleClassName,
                )}
            >
                {coach.text}
                <span
                    aria-hidden="true"
                    className={cn(
                        'absolute h-0 w-0 border-transparent',
                        beside
                            ? cn('bottom-4 -left-2 border-y-[9px] border-r-[9px]', tone.tailLeft)
                            : cn(
                                  'bottom-[-12px] left-1/2 -ml-2.5 border-x-[10px] border-t-[12px] lg:bottom-[-13px] lg:-ml-3 lg:border-x-[12px] lg:border-t-[14px]',
                                  tone.tailDown,
                              ),
                    )}
                />
            </p>
        </div>
    );

    if (beside) {
        return (
            <div className="flex min-h-[88px] items-end gap-1.5">
                {mimi}
                {bubble}
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-[22px]">
            {bubble}
            {mimi}
        </div>
    );
}
