/**
 * Chữ nội bộ của component Mimi (aria-label, chữ ẩn cho trình đọc màn hình).
 * Gom một chỗ để khi có file ngôn ngữ phía frontend thì chỉ cần thay file này.
 * Mọi component đều cho ghi đè bằng prop; đừng rải chuỗi cứng trong component.
 */
export const mimiLabels = {
    close: 'Đóng',
    dismissToast: 'Đóng thông báo',
    tileSelected: 'Đã chọn',
    tileCorrect: 'Đúng',
    tileWrong: 'Sai',
    mascot: {
        idle: 'Mimi, mèo hồng',
        happy: 'Mimi đang vui',
        sad: 'Mimi đang buồn',
        cheer: 'Mimi đang cổ vũ',
        sleep: 'Mimi đang ngủ',
    },
} as const;
