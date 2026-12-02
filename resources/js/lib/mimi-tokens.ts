/**
 * Bản sao các token màu của Mimi để trang /design-system hiển thị mã hex và tính tương phản.
 * NGUỒN CHÍNH là resources/css/mimi.css; test `mimi-tokens.test.ts` kiểm hai nơi luôn khớp nhau.
 * Component KHÔNG import file này: component dùng class Tailwind (`bg-mimi-pink`...).
 */
export type MimiColorToken = {
    /** Tên token, ứng với `--color-<name>` và class `bg-<name>`. */
    name: string;
    hex: string;
    usage: string;
};

export const mimiColorGroups: { title: string; tokens: MimiColorToken[] }[] = [
    {
        title: 'Thương hiệu',
        tokens: [
            { name: 'mimi-pink', hex: '#dc71a5', usage: 'Nút chính, bước đang chọn' },
            { name: 'mimi-pink-shadow', hex: '#a2537a', usage: 'Bóng 3D dưới nút hồng, viền Mimi' },
            { name: 'mimi-pink-50', hex: '#fce4f0', usage: 'Nền nhạt: chip, thẻ, tab' },
            { name: 'mimi-pink-border', hex: '#f0d5e3', usage: 'Viền thẻ, ô chưa chọn' },
            { name: 'mimi-teal', hex: '#64bbb8', usage: 'Nút phụ, trạng thái ĐÚNG' },
            { name: 'mimi-teal-shadow', hex: '#4a8a88', usage: 'Bóng 3D dưới nút xanh ngọc' },
            { name: 'mimi-teal-50', hex: '#e0f4f3', usage: 'Nền ô đúng' },
            { name: 'mimi-teal-ink', hex: '#1e5f5c', usage: 'Chữ trên nền xanh ngọc nhạt' },
            { name: 'mimi-ink', hex: '#3d0f26', usage: 'Chữ đặt trên nền hồng' },
        ],
    },
    {
        title: 'Chữ, nền, viền',
        tokens: [
            { name: 'mimi-text', hex: '#1b2430', usage: 'Chữ thường, viền nút trắng' },
            { name: 'mimi-text-muted', hex: '#4a5565', usage: 'Chữ phụ, mô tả' },
            { name: 'mimi-link', hex: '#8f2d5f', usage: 'Liên kết' },
            { name: 'mimi-link-hover', hex: '#6b1f47', usage: 'Liên kết khi rê chuột, chữ chip' },
            { name: 'mimi-page', hex: '#fff6fa', usage: 'Nền trang' },
            { name: 'mimi-field-border', hex: '#d8b4c9', usage: 'Viền ô nhập' },
            { name: 'mimi-card-shadow', hex: '#dcc3d0', usage: 'Bóng 3D dưới thẻ trắng' },
        ],
    },
    {
        title: 'Trạng thái sai (đúng dùng xanh ngọc)',
        tokens: [
            { name: 'mimi-wrong', hex: '#b3382c', usage: 'Viền sai, nút nguy hiểm' },
            { name: 'mimi-wrong-shadow', hex: '#842920', usage: 'Bóng 3D nút nguy hiểm' },
            { name: 'mimi-wrong-bg', hex: '#ffe1dc', usage: 'Nền ô sai' },
            { name: 'mimi-wrong-ink', hex: '#8a2a20', usage: 'Chữ báo sai' },
            { name: 'mimi-star', hex: '#ffd95e', usage: 'Sao, điểm nhấn' },
        ],
    },
    {
        title: 'Thang xám [Suy ra]',
        tokens: [
            { name: 'mimi-gray-50', hex: '#f8f5f7', usage: 'Nền rất nhạt' },
            { name: 'mimi-gray-100', hex: '#f0ebee', usage: 'Nền ô bị khóa, chip trung tính' },
            { name: 'mimi-gray-200', hex: '#e1d9de', usage: 'Đường kẻ' },
            { name: 'mimi-gray-300', hex: '#cbc0c7', usage: 'Viền nhạt' },
            { name: 'mimi-gray-400', hex: '#9a9099', usage: 'Icon phụ (không dùng cho chữ)' },
            { name: 'mimi-gray-500', hex: '#6f6a73', usage: 'Placeholder, chữ khóa' },
            { name: 'mimi-gray-600', hex: '#4a5565', usage: 'Chữ phụ (điểm neo, = text-muted)' },
            { name: 'mimi-gray-700', hex: '#353f4d', usage: 'Chữ chip trung tính' },
            { name: 'mimi-gray-800', hex: '#252d39', usage: '—' },
            { name: 'mimi-gray-900', hex: '#1b2430', usage: 'Chữ thường (điểm neo, = text)' },
        ],
    },
];

export const mimiColorHex: Record<string, string> = Object.fromEntries(mimiColorGroups.flatMap((group) => group.tokens.map((t) => [t.name, t.hex])));

/** Cặp chữ/nền thật sự dùng trong component, để trang mẫu ghi tỉ lệ tương phản. */
export type ContrastPair = {
    foreground: string;
    background: string;
    /** Dùng ở đâu. */
    usage: string;
    /** `true` = cặp bị cấm, hiển thị để cảnh báo. */
    forbidden?: boolean;
    /** `true` = chữ lớn (≥ 24px hoặc ≥ 19px đậm), ngưỡng AA là 3. */
    large?: boolean;
};

export const contrastPairs: ContrastPair[] = [
    { foreground: 'mimi-ink', background: 'mimi-pink', usage: 'Chữ nút chính (hồng)', large: true },
    { foreground: 'mimi-ink', background: 'mimi-pink', usage: 'Chữ tab đang chọn, chip đặc trên hồng' },
    { foreground: 'white', background: 'mimi-pink', usage: 'Chữ TRẮNG trên hồng: KHÔNG DÙNG', forbidden: true },
    { foreground: 'mimi-text', background: 'mimi-teal', usage: 'Chữ nút phụ (xanh ngọc)', large: true },
    { foreground: 'mimi-ink', background: 'mimi-pink-50', usage: 'Chữ ô đã chọn' },
    { foreground: 'mimi-link-hover', background: 'mimi-pink-50', usage: 'Chữ chip, tab chưa chọn' },
    { foreground: 'mimi-teal-ink', background: 'mimi-teal-50', usage: 'Ô đúng, thông báo thành công' },
    { foreground: 'mimi-wrong-ink', background: 'mimi-wrong-bg', usage: 'Ô sai, thông báo lỗi' },
    { foreground: 'white', background: 'mimi-wrong', usage: 'Chữ nút nguy hiểm', large: true },
    { foreground: 'mimi-text', background: 'mimi-page', usage: 'Chữ thường trên nền trang' },
    { foreground: 'mimi-text-muted', background: 'mimi-page', usage: 'Chữ phụ trên nền trang' },
    { foreground: 'mimi-text-muted', background: 'white', usage: 'Chữ phụ trên thẻ trắng' },
    { foreground: 'mimi-link', background: 'mimi-page', usage: 'Liên kết' },
    { foreground: 'mimi-gray-500', background: 'white', usage: 'Placeholder ô nhập' },
];

export function resolveHex(name: string): string {
    if (name === 'white') return '#ffffff';
    const hex = mimiColorHex[name];
    if (!hex) throw new Error(`Không có token màu: ${name}`);
    return hex;
}
