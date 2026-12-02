/**
 * Chữ tiếng Việt cho giọng đọc (P1.06). Nhãn lấy nguyên văn từ docs/screens/d-soan-bai.md (D6) và h-tai-khoan.md (H1):
 * `Giọng` (Anh–Anh/Anh–Mỹ), `Kiểu giọng` (Nữ/Nam), `Tốc độ đọc` (Chậm/Vừa/Thường), `Nghe thử`.
 * Các thông báo "máy không có giọng" là lời đề xuất [Suy ra] (docs chỉ yêu cầu "báo nhẹ, không treo").
 */
export const speech = {
    voiceLabel: 'Giọng',
    genderLabel: 'Kiểu giọng',
    rateLabel: 'Tốc độ đọc',
    preview: 'Nghe thử',
    previewing: 'Đang đọc…',
    previewWord: 'cat', // [Suy ra] từ đọc thử mặc định

    accents: {
        'en-GB': 'Anh–Anh',
        'en-US': 'Anh–Mỹ',
    },
    genders: {
        female: 'Nữ',
        male: 'Nam',
    },
    rates: {
        slow: 'Chậm',
        medium: 'Vừa',
        normal: 'Thường',
    },

    // [Suy ra] Thông báo nhẹ, không chặn việc chơi.
    notices: {
        unsupported: 'Trình duyệt này không đọc được tiếng Anh. Bé vẫn xem hình và chơi được, nhưng sẽ không nghe thấy từ.',
        noVoice: 'Máy này chưa có giọng đọc tiếng Anh. Bé vẫn xem hình và chơi được, nhưng có thể không nghe thấy từ.',
        otherGender: 'Máy này chưa có giọng {gender} cho vùng này, nên đang dùng giọng gần nhất.',
        otherAccent: 'Máy này chưa có giọng {gender} {accent}, nên đang dùng giọng {gender} gần nhất.',
        blocked: 'Trình duyệt đang chặn âm thanh. Chạm vào màn hình rồi thử lại nhé.',
        failed: 'Chưa nghe thấy tiếng. Kiểm tra âm lượng và chế độ im lặng của máy rồi thử lại nhé.',
        loading: 'Đang tìm giọng đọc trên máy…',
    },
} as const;
