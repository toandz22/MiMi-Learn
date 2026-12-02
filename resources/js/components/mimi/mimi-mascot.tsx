import { type CSSProperties, type ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { mimiLabels } from './labels';

/**
 * Biểu cảm của Mimi. Khớp bảng trong docs/design-system.md mục 4:
 * idle (mặc định), happy = vui (đúng), sad = buồn (oops, sai), cheer = cổ vũ, sleep (9 giây không chạm).
 */
export type MimiMood = 'idle' | 'happy' | 'sad' | 'cheer' | 'sleep';

export type MimiMascotProps = {
    mood?: MimiMood;
    /** Cạnh của khung vuông, đơn vị px. */
    size?: number;
    /** false = đứng yên (vd. tắt hiệu ứng). Người dùng bật "giảm chuyển động" thì CSS tự tắt. */
    animated?: boolean;
    /** Ghi đè chữ mô tả cho trình đọc màn hình. */
    label?: string;
    /** `head` = chỉ lộ đầu (cắt từ cằm xuống), dùng để Mimi ló đầu sau mép thẻ. Mặc định cả người. */
    crop?: 'full' | 'head';
    /** Hai tay che mắt (vd. lúc cô nhập mật khẩu: Mimi không nhìn trộm). */
    coverEyes?: boolean;
    className?: string;
};

// Màu lấy từ biến CSS của token để không gõ hex trong component.
const PINK = 'var(--color-mimi-pink)';
const PINK_DARK = 'var(--color-mimi-pink-shadow)';
const PINK_LIGHT = 'var(--color-mimi-pink-50)';
const INK = 'var(--color-mimi-ink)';
const BLUSH = '#ff9fc6'; // má hồng: tông riêng của Mimi, không dùng ở chỗ khác

const originAt = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

const bodyAnimation: Record<MimiMood, string> = {
    idle: 'animate-mimi-bob',
    happy: 'animate-mimi-hop',
    sad: 'animate-mimi-jiggle',
    cheer: 'animate-mimi-hop',
    sleep: 'animate-mimi-breathe',
};

function Eyes({ mood }: { mood: MimiMood }) {
    if (mood === 'happy' || mood === 'cheer') {
        // mắt cười ^ ^
        return (
            <g fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round">
                <path d="M65 88 Q76 72 87 88" />
                <path d="M113 88 Q124 72 135 88" />
            </g>
        );
    }
    if (mood === 'sleep') {
        return (
            <g fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round">
                <path d="M66 84 Q76 93 86 84" />
                <path d="M114 84 Q124 93 134 84" />
            </g>
        );
    }
    // mắt mở: idle chớp mắt, sad thêm lông mày nhướn
    return (
        <g>
            <g className={mood === 'idle' ? 'animate-mimi-blink' : undefined} style={originAt(100, 84)}>
                <ellipse cx={76} cy={84} rx={8} ry={mood === 'sad' ? 10 : 9} fill={INK} />
                <ellipse cx={124} cy={84} rx={8} ry={mood === 'sad' ? 10 : 9} fill={INK} />
                <circle cx={79} cy={80} r={3} fill="#fff" />
                <circle cx={127} cy={80} r={3} fill="#fff" />
            </g>
            {mood === 'sad' && (
                <g fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round">
                    <path d="M64 72 L87 63" />
                    <path d="M136 72 L113 63" />
                </g>
            )}
        </g>
    );
}

function Mouth({ mood }: { mood: MimiMood }) {
    switch (mood) {
        case 'happy':
            return <path d="M88 112 Q100 128 112 112 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
        case 'cheer':
            return (
                <g>
                    <path d="M84 110 Q100 140 116 110 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
                    <path d="M92 125 Q100 120 108 125 Q100 133 92 125 Z" fill="#ff7aa8" />
                </g>
            );
        case 'sad':
            return <path d="M90 120 Q100 111 110 120" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
        case 'sleep':
            return <ellipse cx={100} cy={116} rx={4} ry={3} fill={INK} />;
        default:
            // miệng "w" của mèo
            return (
                <path
                    d="M90 113 Q95 121 100 113 Q105 121 110 113"
                    fill="none"
                    stroke={INK}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            );
    }
}

/** Mimi, mèo hồng: SVG vẽ bằng code (placeholder, thay bằng bản vẽ chính thức khi có). */
export function MimiMascot({ mood = 'idle', size = 160, animated = true, label, crop = 'full', coverEyes = false, className }: MimiMascotProps) {
    const raised = mood === 'cheer';
    // Cắt đầu: viền trên lấy cả tai (y=8), viền dưới ngay dưới miệng (y=126).
    const viewBox = crop === 'head' ? '0 8 200 118' : '0 0 200 200';
    const height = crop === 'head' ? Math.round((size * 118) / 200) : size;

    return (
        <svg
            data-slot="mimi-mascot"
            data-mood={mood}
            role="img"
            aria-label={label ?? mimiLabels.mascot[mood]}
            data-crop={crop}
            data-cover-eyes={coverEyes || undefined}
            viewBox={viewBox}
            width={size}
            height={height}
            className={cn(crop === 'head' ? 'overflow-hidden' : 'overflow-visible', className)}
        >
            <g className={animated ? bodyAnimation[mood] : undefined} style={originAt(100, 190)}>
                {/* đuôi */}
                <g className={animated && mood !== 'sleep' ? 'animate-mimi-wag' : undefined} style={originAt(138, 165)}>
                    <path d="M138 168 C186 170 192 118 166 104" fill="none" stroke={PINK_DARK} strokeWidth={20} strokeLinecap="round" />
                    <path d="M138 168 C186 170 192 118 166 104" fill="none" stroke={PINK} strokeWidth={14} strokeLinecap="round" />
                </g>

                {/* thân */}
                <ellipse cx={100} cy={152} rx={47} ry={38} fill={PINK} stroke={PINK_DARK} strokeWidth={3} />
                <ellipse cx={100} cy={160} rx={28} ry={24} fill={PINK_LIGHT} />

                {/* chân trước (hai chân sau giữ nguyên cả khi cổ vũ) */}
                <g fill={PINK} stroke={PINK_DARK} strokeWidth={3}>
                    <ellipse cx={76} cy={184} rx={15} ry={9} />
                    <ellipse cx={124} cy={184} rx={15} ry={9} />
                </g>

                {/* tai */}
                <g fill={PINK} stroke={PINK_DARK} strokeWidth={3} strokeLinejoin="round">
                    <path d="M50 66 L44 14 L92 44 Z" />
                    <path d="M150 66 L156 14 L108 44 Z" />
                </g>
                <g fill={PINK_LIGHT}>
                    <path d="M55 54 L53 31 L75 44 Z" />
                    <path d="M145 54 L147 31 L125 44 Z" />
                </g>

                {/* đầu */}
                <ellipse cx={100} cy={92} rx={64} ry={52} fill={PINK} stroke={PINK_DARK} strokeWidth={3} />

                {/* hai tay giơ lên khi cổ vũ (vẽ sau đầu để thấy rõ) */}
                {raised && (
                    <g fill={PINK} stroke={PINK_DARK} strokeWidth={3}>
                        <ellipse cx={26} cy={86} rx={11} ry={24} transform="rotate(-18 26 86)" />
                        <ellipse cx={174} cy={86} rx={11} ry={24} transform="rotate(18 174 86)" />
                    </g>
                )}

                {/* má hồng, râu */}
                <circle cx={60} cy={106} r={10} fill={BLUSH} opacity={0.85} />
                <circle cx={140} cy={106} r={10} fill={BLUSH} opacity={0.85} />
                <g stroke={PINK_DARK} strokeWidth={2.5} strokeLinecap="round" display={raised ? 'none' : undefined}>
                    <path d="M38 96 L16 91" />
                    <path d="M38 106 L16 108" />
                    <path d="M162 96 L184 91" />
                    <path d="M162 106 L184 108" />
                </g>

                {coverEyes ? (
                    // Hai chân trước đưa lên che mắt.
                    <g fill={PINK} stroke={PINK_DARK} strokeWidth={3}>
                        <ellipse className="animate-mimi-pop" style={originAt(76, 86)} cx={76} cy={86} rx={19} ry={14} />
                        <ellipse className="animate-mimi-pop" style={originAt(124, 86)} cx={124} cy={86} rx={19} ry={14} />
                    </g>
                ) : (
                    <Eyes mood={mood} />
                )}

                {/* mũi */}
                <path d="M94 99 Q100 95 106 99 Q100 108 94 99 Z" fill={INK} />
                <Mouth mood={mood} />

                {/* giọt mồ hôi khi sai */}
                {mood === 'sad' && <path d="M152 58 Q146 70 152 76 Q158 70 152 58 Z" fill="#8fd3e8" stroke="#4fa6c4" strokeWidth={2} />}

                {/* sao khi cổ vũ */}
                {mood === 'cheer' && (
                    <g fill="var(--color-mimi-star)" stroke={INK} strokeWidth={2} strokeLinejoin="round">
                        <path transform="translate(-12 -44)" d="M26 66 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 z" />
                        <path transform="translate(12 -44)" d="M174 62 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 z" />
                    </g>
                )}
            </g>

            {/* z z z khi ngủ (nằm ngoài nhóm thân để không rung theo) */}
            {mood === 'sleep' && (
                <g fill={INK} fontWeight={800} fontFamily="inherit" aria-hidden="true">
                    <text x={146} y={52} fontSize={22} className={animated ? 'animate-mimi-zzz' : undefined}>
                        z
                    </text>
                    <text x={160} y={34} fontSize={16} className={animated ? 'animate-mimi-zzz' : undefined} style={{ animationDelay: '0.8s' }}>
                        z
                    </text>
                </g>
            )}
        </svg>
    );
}

export type MimiBubbleTone = 'default' | 'correct' | 'wrong';

const bubbleTone: Record<MimiBubbleTone, string> = {
    default: 'bg-white text-mimi-ink',
    correct: 'bg-mimi-teal-50 text-mimi-teal-ink',
    wrong: 'bg-mimi-wrong-bg text-mimi-wrong-ink',
};

/** Bong bóng thoại của Mimi: chữ tiếng Việt ngắn; nền đổi theo đúng/sai. */
export function MimiBubble({ tone = 'default', className, children }: { tone?: MimiBubbleTone; className?: string; children: ReactNode }) {
    return (
        <p
            data-slot="mimi-bubble"
            data-tone={tone}
            className={cn(
                'animate-mimi-bubble rounded-mimi-tile border-mimi-pink-border shadow-mimi-card border-2 px-4 py-2 text-base font-extrabold',
                bubbleTone[tone],
                className,
            )}
        >
            {children}
        </p>
    );
}
