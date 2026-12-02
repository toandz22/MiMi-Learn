/**
 * Chữ tiếng Việt màn làm quen lần đầu A5 (P1.02). Lấy nguyên văn từ docs/screens/a-vao-he-thong.md.
 * [Suy ra]: lời đề xuất. Bước 3 bỏ chữ "bằng AI, từ thư viện" của canvas vì AI (Phase 4) và thư viện chung (Phase 3)
 * chưa có; không hứa tính năng chưa làm.
 */
export const onboarding = {
    pageTitle: 'Làm quen lần đầu', // [Suy ra]
    stepOf: 'Bước {step}/3',
    progressLabel: 'Tiến độ làm quen', // [Suy ra] aria-label
    logoLabel: 'Về trang giới thiệu',

    step1: {
        title: 'Cô dạy bé nhóm tuổi nào?',
        text: 'Cô chọn nhiều nhóm cũng được. Mình sẽ gợi ý từ vựng và trò chơi hợp tuổi.',
        legend: 'Nhóm tuổi', // [Suy ra] nhãn cho nhóm nút bật/tắt
        next: 'Tiếp tục',
    },

    step2: {
        title: 'Tạo lớp đầu tiên',
        text: 'Cô nhập tên lớp. Danh sách bé thêm sau cũng được.',
        name: 'Tên lớp',
        placeholder: 'Lớp {band} A', // {band} = nhóm tuổi đầu tiên cô chọn, vd. "Lớp 5–7 tuổi A"
        note: 'Với bé, cô chỉ nhập tên gọi hoặc mã. Không nhập họ tên đầy đủ, ngày sinh hay số điện thoại.',
        create: 'Tạo lớp',
        skip: 'Bỏ qua',
    },

    step3: {
        title: 'Xong rồi, mời cô vào soạn bài',
        text: 'Cô có thể tạo bài đầu tiên bằng cách tự chọn từ trong ngân hàng từ vựng.', // [Suy ra] bỏ AI và thư viện
        dashboard: 'Vào trang tổng quan',
        createActivity: 'Tạo bài đầu tiên',
    },
} as const;
