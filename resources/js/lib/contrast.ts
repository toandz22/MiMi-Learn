/** Tính tỉ lệ tương phản màu theo WCAG 2.x (dùng cho trang /design-system và test). */

function parseHex(hex: string): [number, number, number] {
    const clean = hex.trim().replace(/^#/, '');
    const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
        throw new Error(`Mã màu không hợp lệ: ${hex}`);
    }
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

export function relativeLuminance(hex: string): number {
    const [r, g, b] = parseHex(hex).map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tỉ lệ tương phản từ 1 (không khác biệt) đến 21 (đen/trắng). */
export function contrastRatio(foreground: string, background: string): number {
    const a = relativeLuminance(foreground);
    const b = relativeLuminance(background);
    const [lighter, darker] = a >= b ? [a, b] : [b, a];
    return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AAA' | 'AA' | 'AA-large' | 'fail';

/** AA: chữ thường ≥ 4,5; chữ lớn (≥ 24px hoặc ≥ 19px đậm) ≥ 3. AAA: ≥ 7. */
export function wcagLevel(ratio: number): WcagLevel {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA-large';
    return 'fail';
}
