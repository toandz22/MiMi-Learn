/**
 * Luật chỉnh bài ở D6, tính ở máy khách để giao diện đổi ngay (máy chủ chuẩn hóa lại theo cùng luật:
 * App\Actions\Activities\UpdateActivity). Hàm thuần, không phụ thuộc React.
 */
export type GameAvailability = Record<string, { available: boolean; reasons: { code: string; count?: number; min?: number }[] }>;

export type StyleState = {
    visual_style: string;
    allowed_styles: string[];
    kid_can_pick_style: boolean;
};

/** Bật/tắt một trò. Kết quả luôn theo thứ tự học và chỉ gồm trò hợp bài; trò không hợp bài không bật được. */
export function toggleGame(games: readonly string[], code: string, order: readonly string[], availability: GameAvailability): string[] {
    const next = new Set(games);
    if (next.has(code)) next.delete(code);
    else if (availability[code]?.available) next.add(code);

    return order.filter((item) => next.has(item) && availability[item]?.available);
}

/** Bật/tắt một style cho bé. Style mặc định không tắt được. */
export function toggleStyle(state: StyleState, style: string, allStyles: readonly string[]): StyleState {
    if (style === state.visual_style) return state;

    const allowed = new Set(state.allowed_styles);
    if (allowed.has(style)) allowed.delete(style);
    else allowed.add(style);

    return { ...state, allowed_styles: allStyles.filter((item) => allowed.has(item)) };
}

/** Đổi style mặc định: style mới tự được bật. */
export function setDefaultStyle(state: StyleState, style: string, allStyles: readonly string[]): StyleState {
    const allowed = new Set([...state.allowed_styles, style]);

    return { ...state, visual_style: style, allowed_styles: allStyles.filter((item) => allowed.has(item)) };
}

/** Các style bé thật sự được chọn: tắt "Cho bé tự chọn style" thì chỉ còn style mặc định. */
export function effectiveStyles(state: StyleState): string[] {
    return state.kid_can_pick_style ? state.allowed_styles : [state.visual_style];
}
