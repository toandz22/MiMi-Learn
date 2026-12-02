import { type CSSProperties } from 'react';

import { mimiLabels } from '@/components/mimi/labels';
import { type MimiMood } from '@/components/mimi/mimi-mascot';
import { cn } from '@/lib/utils';

const INK = 'var(--color-mimi-ink)';
const PINK = 'var(--color-mimi-pink)';
const PINK_LIGHT = 'var(--color-mimi-pink-50)';
const TEAL = 'var(--color-mimi-teal)';
const TEAL_DARK = 'var(--color-mimi-teal-shadow)';

const bodyAnimation: Record<MimiMood, string> = {
    idle: 'animate-mimi-bob',
    happy: 'animate-mimi-hop',
    cheer: 'animate-mimi-hop',
    sad: 'animate-mimi-jiggle',
    sleep: 'animate-mimi-breathe',
};

const at = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

/**
 * Mimi của màn chơi theo bản vẽ trên canvas (mèo hồng, nơ xanh ngọc trên tai; viewBox 120).
 * Khác `MimiMascot` (P0.02, bản tạm) ở nét vẽ; giữ cùng `data-slot`, `data-mood` và nhãn đọc màn hình.
 * Chưa có bản vẽ chính thức thì dùng bản này cho F3/F4/F8; khi có thì thay một chỗ (docs/design-system.md mục 4).
 */
export function PlayMimi({ mood = 'idle', size = 120, animated = true }: { mood?: MimiMood; size?: number; animated?: boolean }) {
    const happy = mood === 'happy' || mood === 'cheer';

    return (
        <div className={cn('relative shrink-0 origin-bottom', animated && bodyAnimation[mood])} style={{ width: size, height: size }}>
            <svg
                data-slot="mimi-mascot"
                data-mood={mood}
                role="img"
                aria-label={mimiLabels.mascot[mood]}
                width={size}
                height={size}
                viewBox="0 0 120 120"
                className="block overflow-visible"
            >
                <g className={animated ? 'animate-mimi-wag' : undefined} style={at(88, 100)}>
                    <path d="M86 100 Q118 98 110 66" stroke={PINK} strokeWidth={10} fill="none" strokeLinecap="round" />
                </g>
                <ellipse cx={60} cy={94} rx={30} ry={22} fill={PINK} />
                <ellipse cx={60} cy={99} rx={17} ry={14} fill={PINK_LIGHT} />
                <ellipse cx={44} cy={112} rx={11} ry={7} fill={PINK} />
                <ellipse cx={76} cy={112} rx={11} ry={7} fill={PINK} />
                <path d="M30 34 L32 8 L54 26Z" fill={PINK} />
                <path d="M90 34 L88 8 L66 26Z" fill={PINK} />
                <path d="M35 30 L36 17 L47 26Z" fill={PINK_LIGHT} />
                <path d="M85 30 L84 17 L73 26Z" fill={PINK_LIGHT} />
                <ellipse cx={60} cy={54} rx={40} ry={33} fill={PINK} />
                <path d="M52 26 L54 36 M60 24 L60 35 M68 26 L66 36" stroke="#b9568a" strokeWidth={4} strokeLinecap="round" />
                <ellipse cx={34} cy={64} rx={8} ry={5.5} fill="#ff9ec8" opacity={0.75} />
                <ellipse cx={86} cy={64} rx={8} ry={5.5} fill="#ff9ec8" opacity={0.75} />

                {(mood === 'idle' || mood === 'sad') && (
                    <g
                        className={mood === 'idle' && animated ? 'animate-mimi-blink' : undefined}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    >
                        <ellipse cx={45} cy={54} rx={5.5} ry={7} fill={INK} />
                        <ellipse cx={75} cy={54} rx={5.5} ry={7} fill={INK} />
                        <circle cx={47} cy={51} r={2} fill="#fff" />
                        <circle cx={77} cy={51} r={2} fill="#fff" />
                    </g>
                )}
                {happy && (
                    <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round">
                        <path d="M38 57 Q45 46 52 57" />
                        <path d="M68 57 Q75 46 82 57" />
                    </g>
                )}
                {mood === 'sleep' && (
                    <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round">
                        <path d="M38 53 Q45 59 52 53" />
                        <path d="M68 53 Q75 59 82 53" />
                    </g>
                )}
                {mood === 'sad' && (
                    <g>
                        <path d="M38 41 L52 45 M82 41 L68 45" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
                        <path d="M100 36 Q105 46 100 50 Q95 46 100 36Z" fill="#8fd3ff" />
                    </g>
                )}

                <path d="M56 62 L64 62 L60 67Z" fill={INK} />
                {(mood === 'idle' || mood === 'sleep') && (
                    <path d="M60 67 Q55 75 49 70 M60 67 Q65 75 71 70" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                )}
                {happy && (
                    <g>
                        <path d="M48 68 Q60 88 72 68 Z" fill="#8f2d5f" />
                        <path d="M54 78 Q60 83 66 78 Q60 73 54 78Z" fill="#ff8fb8" />
                    </g>
                )}
                {mood === 'sad' && <path d="M52 77 Q60 69 68 77" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />}

                <path
                    d="M20 60 L5 55 M20 67 L5 69 M100 60 L115 55 M100 67 L115 69"
                    stroke={INK}
                    strokeWidth={2.5}
                    opacity={0.55}
                    strokeLinecap="round"
                />
                {/* nơ xanh ngọc */}
                <path d="M92 26 L106 18 L106 34Z M92 26 L78 18 L78 34Z" fill={TEAL} />
                <circle cx={92} cy={26} r={4.5} fill={TEAL_DARK} />

                {mood === 'sleep' && (
                    <g fontWeight={800} fill={TEAL_DARK} aria-hidden="true">
                        <text x={98} y={30} fontSize={18} className={animated ? 'animate-mimi-zzz' : undefined}>
                            z
                        </text>
                        <text x={108} y={16} fontSize={14} className={animated ? 'animate-mimi-zzz' : undefined} style={{ animationDelay: '0.8s' }}>
                            z
                        </text>
                        <text x={116} y={4} fontSize={11} className={animated ? 'animate-mimi-zzz' : undefined} style={{ animationDelay: '1.6s' }}>
                            z
                        </text>
                    </g>
                )}
            </svg>
        </div>
    );
}
