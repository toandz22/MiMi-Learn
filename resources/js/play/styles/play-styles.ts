import { type CSSProperties } from 'react';

/**
 * Visual style của màn chơi (P1.10, docs/screens/k-visual-style-tro-choi.md, docs/design-system.md mục 7).
 * Mỗi style là MỘT BỘ TOKEN (biến CSS) cộng một cảnh nền SVG nhỏ, không phải code riêng cho từng style: logic trò chơi,
 * câu hỏi và cách chấm không đổi. Thêm style mới ở Phase 2 (P2.09) = thêm một mục vào `PLAY_STYLES` (và một cảnh nền nếu có).
 *
 * "Mặc định Mimi" KHÔNG có token: nó chính là diện mạo gốc của F4 (canvas), nên mọi luật ở `resources/css/play-styles.css`
 * chỉ áp cho style khác Mimi. Trạng thái đúng/sai KHÔNG đổi theo style (đúng xanh ngọc, sai đỏ).
 */
export type PlayShape = 'round' | 'leaf';

export type PlayStyleDef = {
    code: string;
    /** `leaf`: ô hình vẽ bằng SVG hình lá (có cuống, gân); `round`: chỉ đổi border-radius theo `--play-tile-radius`. */
    shape: PlayShape;
    /** Mã cảnh nền SVG (xem `styles/scenery.tsx`); null = nền mặc định của Mimi. */
    scenery: 'forest' | null;
    /** Biến CSS đặt lên khung chơi. Chỉ ghi những biến khác mặc định. */
    vars: Record<string, string>;
};

/** Hình lá của K1: viền theo trạng thái, cuống nâu, gân mờ (viewBox 160×136, `background-size: contain`). */
function leafUrl(fill: string, stroke: string): string {
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 136'>` +
        `<path d='M80 8C132 20 152 72 80 126C8 72 28 20 80 8Z' fill='${fill}' stroke='${stroke}' stroke-width='6' stroke-linejoin='round'/>` +
        `<path d='M80 126V134' stroke='#8A5A3B' stroke-width='6' stroke-linecap='round'/>` +
        `<path d='M80 24V112M80 60L58 44M80 78L102 60' stroke='${stroke}' stroke-width='3' opacity='.35' stroke-linecap='round' fill='none'/>` +
        `</svg>`;

    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const DEFAULT_PLAY_STYLE = 'mimi';

export const PLAY_STYLES: Readonly<Record<string, PlayStyleDef>> = {
    mimi: { code: 'mimi', shape: 'round', scenery: null, vars: {} },
    forest: {
        code: 'forest',
        shape: 'leaf',
        scenery: 'forest',
        vars: {
            '--play-bg': 'linear-gradient(180deg,#CDEFD2 0%,#E9F7DA 55%,#B9E2A2 100%)',
            '--play-tile-radius': '4px 28px 4px 28px',
            '--play-tile-border': '#BFE3B4',
            '--play-tile-shadow': '#9CCB8F',
            '--play-tile-selected-bg': '#EAF7E0',
            '--play-btn': '#7BC96F',
            '--play-btn-ink': '#123A1A',
            '--play-btn-shadow': '#4E9A45',
            '--play-hear': '#FFD95E',
            '--play-hear-ink': '#3B2A00',
            '--play-hear-shadow': '#C9A21F',
            '--play-dock-bg': 'transparent',
            '--play-leaf-default': leafUrl('#FFFFFF', '#BFE3B4'),
            '--play-leaf-correct': leafUrl('#E0F4F3', '#64BBB8'),
            '--play-leaf-wrong': leafUrl('#FFE1DC', '#B3382C'),
            // Dùng lại biến của design system để bóng thẻ, chip và chữ phụ ăn theo style mà không đụng component.
            '--color-mimi-card-shadow': '#9CCB8F',
            '--color-mimi-play-bg': '#E9F7DA',
            '--color-mimi-text-muted': '#2D5A32',
        },
    },
};

/** Mã lạ (style Phase 2 chưa làm, dữ liệu cũ) rơi về Mimi, không bao giờ làm hỏng màn chơi. */
export function resolvePlayStyle(code: string | null | undefined): PlayStyleDef {
    return (code && PLAY_STYLES[code]) || PLAY_STYLES[DEFAULT_PLAY_STYLE];
}

export function playStyleVars(code: string | null | undefined): CSSProperties {
    return resolvePlayStyle(code).vars as CSSProperties;
}
