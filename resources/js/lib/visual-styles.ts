/**
 * Chín visual style của canvas D6 (docs/design-system.md mục 8, artboard K1–K8). Đây chỉ là DỮ LIỆU để vẽ ô style
 * và khối "Bé sẽ thấy" ở D6; token thật của từng style (màu, bo góc, hình ô đáp án) làm ở P1.10.
 * `available`: style đã có ở máy chủ (App\Enums\VisualStyle); Phase 1 chỉ có `mimi` và `forest`.
 */
export type VisualStyleMeta = {
    code: string;
    /** Nền gradient của ô nhỏ và khung điện thoại. */
    bg: string;
    ink: string;
    /** Màu nút chính. */
    btn: string;
    /** Màu viền ô đáp án chưa chọn. */
    border: string;
    /** Màu điểm nhấn (vòng tròn trang trí). */
    accent: string;
    /** Bo góc ô đáp án: mỗi style một hình dạng. */
    radius: string;
};

export const VISUAL_STYLES: readonly VisualStyleMeta[] = [
    {
        code: 'mimi',
        bg: 'linear-gradient(180deg,#E6F6F5,#FBE4EE)',
        ink: '#1B2430',
        btn: '#DC71A5',
        border: '#F0D5E3',
        accent: '#64BBB8',
        radius: '12px',
    },
    {
        code: 'forest',
        bg: 'linear-gradient(180deg,#CDEFD2,#B9E2A2)',
        ink: '#1B2430',
        btn: '#7BC96F',
        border: '#BFE3B4',
        accent: '#4CAF50',
        radius: '4px 28px 4px 28px',
    },
    {
        code: 'ocean',
        bg: 'linear-gradient(180deg,#C6ECFB,#5DB4E0)',
        ink: '#0B2540',
        btn: '#FF9E7A',
        border: '#BDE3F5',
        accent: '#3F9ED0',
        radius: '50%',
    },
    {
        code: 'space',
        bg: 'linear-gradient(180deg,#1E1A4A,#4A2F8F)',
        ink: '#FFFFFF',
        btn: '#FFD95E',
        border: '#D7CCFF',
        accent: '#DC71A5',
        radius: '50%',
    },
    {
        code: 'princess',
        bg: 'linear-gradient(180deg,#FFE0EF,#FFC2DD)',
        ink: '#3D0F26',
        btn: '#DC71A5',
        border: '#F4BCD7',
        accent: '#B89BFF',
        radius: '18px 18px 8px 8px',
    },
    {
        code: 'farm',
        bg: 'linear-gradient(180deg,#FFF1C9,#CDE9A8)',
        ink: '#1B2430',
        btn: '#F2A65A',
        border: '#F0DCA0',
        accent: '#E8574A',
        radius: '6px',
    },
    {
        code: 'dino',
        bg: 'linear-gradient(180deg,#E3F2B8,#9ED67A)',
        ink: '#1B2430',
        btn: '#8ED06A',
        border: '#CFE8A0',
        accent: '#3E9B5A',
        radius: '50% 50% 45% 45%/60% 60% 40% 40%',
    },
    {
        code: 'city',
        bg: 'linear-gradient(180deg,#DCE9F5,#B7CBE0)',
        ink: '#1B2430',
        btn: '#F2C14E',
        border: '#C6D6E6',
        accent: '#E8574A',
        radius: '50%',
    },
    {
        code: 'pencil',
        bg: 'linear-gradient(180deg,#FBFAF4,#EEEBDD)',
        ink: '#2B2B2B',
        btn: '#9AA0A6',
        border: '#D6D2C2',
        accent: '#64BBB8',
        radius: '8px 14px 6px 12px',
    },
];

export function visualStyle(code: string): VisualStyleMeta {
    return VISUAL_STYLES.find((style) => style.code === code) ?? VISUAL_STYLES[0];
}
