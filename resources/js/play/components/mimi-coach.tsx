import { MimiBubble, type MimiBubbleTone, MimiMascot, type MimiMood } from '@/components/mimi/mimi-mascot';
import { useMediaQuery } from '../hooks/use-media-query';

export type Coach = { mood: MimiMood; tone: MimiBubbleTone; text: string };

/**
 * Mimi và bong bóng thoại. Điện thoại: Mimi nhỏ bên trái, bong bóng bên phải. Laptop (≥1024px): cột trái, Mimi lớn
 * (~270px) và bong bóng bên dưới (docs/screens/f-be-va-phu-huynh-choi.md, bảng bố cục). Một component, không hai bản.
 * Chạm Mimi: `onTap` (đánh thức, chào...).
 */
export function MimiCoach({ coach, animated, onTap }: { coach: Coach; animated: boolean; onTap?: () => void }) {
    const wide = useMediaQuery('(min-width: 1024px)');

    return (
        <div className="flex items-center gap-3 lg:flex-col lg:gap-4">
            <button
                type="button"
                onClick={onTap}
                tabIndex={onTap ? 0 : -1}
                className="mimi-focus shrink-0 cursor-pointer rounded-full"
                data-testid="mimi-button"
            >
                <MimiMascot mood={coach.mood} size={wide ? 270 : 96} animated={animated} />
            </button>
            <div role="status" aria-live="polite" className="min-w-0 flex-1 lg:flex-none lg:text-center">
                <MimiBubble key={`${coach.tone}:${coach.text}`} tone={coach.tone} className={animated ? undefined : 'animate-none'}>
                    {coach.text}
                </MimiBubble>
            </div>
        </div>
    );
}
