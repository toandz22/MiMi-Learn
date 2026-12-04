/**
 * Màu chấm của avatar bé ở F1 (canvas: hồng, đỏ, tím, xanh ngọc đậm, xanh dương). Là dữ liệu trang trí phân biệt các bé,
 * không phải token thương hiệu. `ink` là màu chữ cái: chấm hồng dùng mimi-ink (quy tắc chữ trên nền hồng), các chấm còn lại dùng trắng.
 */
export const KID_COLORS = [
    { bg: '#dc71a5', ink: '#3d0f26' },
    { bg: '#b3382c', ink: '#ffffff' },
    { bg: '#5b4bb3', ink: '#ffffff' },
    { bg: '#3e8f8b', ink: '#ffffff' },
    { bg: '#1b6fa8', ink: '#ffffff' },
] as const;

export function kidColor(studentId: number) {
    return KID_COLORS[Math.abs(studentId) % KID_COLORS.length];
}

/** Chữ cái đầu của tên gọi (canvas lấy chữ đầu của từ cuối: "Bảo An" → "A"). */
export function kidInitial(name: string): string {
    const last = name.trim().split(/\s+/).pop() ?? '';

    return (Array.from(last)[0] ?? '?').toLocaleUpperCase('vi');
}
