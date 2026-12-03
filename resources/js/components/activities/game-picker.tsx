import { type ComponentType, useId } from 'react';

import { fmt, lang } from '@/lang';
import { type GameAvailability } from '@/lib/activity-draft';
import { cn } from '@/lib/utils';

import { BookIcon, GridIcon, LinkIcon, SpeakerIcon, TickIcon } from './icons';

const t = lang.activities.d6.games;

type GameCode = keyof typeof t.names;

/** Thứ tự thẻ theo canvas D6 (khác thứ tự học, thứ tự học do máy chủ quyết định khi lưu). */
export const GAME_DISPLAY_ORDER: readonly GameCode[] = ['N1', 'M6', 'M1', 'N2', 'L1'];

/** Icon từng trò, lấy đúng nét của canvas D6. */
const ICONS: Record<GameCode, ComponentType<{ size?: number }>> = {
    N1: SpeakerIcon,
    M6: TickIcon,
    M1: LinkIcon,
    N2: BookIcon,
    L1: GridIcon,
};

type Props = {
    order: readonly string[];
    selected: readonly string[];
    availability: GameAvailability;
    onToggle: (code: string) => void;
};

function isGameCode(code: string): code is GameCode {
    return code in t.names;
}

/**
 * D6: thẻ trò chơi, chọn nhiều, đổi bằng một chạm. Hình thẻ theo canvas: icon trong ô xanh ngọc, tên, mô tả, dòng điều kiện.
 * Trò không hợp bài bị mờ KÈM lý do tiếng Việt (điều kiện lấy từ máy chủ: App\Support\Activities\GameCatalog).
 * Nút dùng aria-pressed; trò mờ vẫn focus được để đọc lý do.
 */
export function GamePicker({ order, selected, availability, onToggle }: Props) {
    const id = useId();

    return (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
            {order.filter(isGameCode).map((code) => {
                const info = availability[code];
                const available = info?.available ?? false;
                const on = available && selected.includes(code);
                const reasonId = `${id}-${code}-reason`;
                const GameIcon = ICONS[code];

                return (
                    <li key={code} className="flex">
                        <button
                            type="button"
                            aria-pressed={on}
                            aria-disabled={!available}
                            aria-describedby={!available ? reasonId : undefined}
                            data-game={code}
                            data-state={!available ? 'unavailable' : on ? 'on' : 'off'}
                            onClick={() => available && onToggle(code)}
                            className={cn(
                                'mimi-focus text-mimi-text relative flex min-h-[190px] w-full flex-col gap-2 rounded-[28px] border-4 p-5 text-left',
                                'shadow-mimi-game-card',
                                !available && 'border-mimi-gray-300 bg-mimi-gray-100 cursor-not-allowed border-dashed shadow-none',
                                available && !on && 'border-mimi-pink-border cursor-pointer bg-white',
                                on && 'border-mimi-pink bg-mimi-pink-50 cursor-pointer',
                            )}
                        >
                            <span
                                className={cn(
                                    'bg-mimi-teal text-mimi-text shadow-mimi-btn-teal flex size-12 items-center justify-center rounded-[18px]',
                                    !available && 'opacity-60',
                                )}
                            >
                                <GameIcon size={26} />
                            </span>
                            <span className={cn('text-xl font-extrabold', !available && 'opacity-70')}>{t.names[code]}</span>
                            <span className={cn('text-mimi-text-muted text-[15px] leading-snug', !available && 'opacity-70')}>
                                {t.descriptions[code]}
                            </span>
                            <span className={cn('text-mimi-link mt-auto text-[13px] font-extrabold', !available && 'opacity-70')}>
                                {t.needs[code]}
                            </span>
                            {!available && (
                                <span id={reasonId} className="text-mimi-wrong-ink text-sm font-bold">
                                    {t.unavailable}:{' '}
                                    {info?.reasons
                                        .map((reason) =>
                                            fmt(t.reasons[reason.code as keyof typeof t.reasons] ?? reason.code, {
                                                min: String(reason.min ?? ''),
                                                count: String(reason.count ?? ''),
                                            }),
                                        )
                                        .join(' ')}
                                </span>
                            )}
                            {on && (
                                <span
                                    className="bg-mimi-pink text-mimi-ink absolute top-3 right-3 flex size-7 items-center justify-center rounded-full"
                                    role="img"
                                    aria-label={t.selectedMark}
                                >
                                    <TickIcon size={16} />
                                </span>
                            )}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
