/**
 * Chữ tiếng Việt trang giới thiệu A1 (P1.02). Câu chữ lấy nguyên văn từ docs/screens/a-vao-he-thong.md.
 * Chữ đánh dấu [Suy ra] là lời đề xuất (docs chỉ ghi "mô tả", chưa có câu cụ thể).
 * AI là Phase 4 và phiếu in là Phase 2: chưa có thì ghi "Sắp có", không hứa tính năng chưa làm.
 */
export const landing = {
    meta: {
        title: 'Trò chơi và phiếu bài tập tiếng Anh cho bé 2–10 tuổi',
        description:
            'Dành cho cô giáo dạy tiếng Anh: tạo trò chơi từ vựng cho bé 2–10 tuổi trong vài phút, gửi link vào nhóm Zalo, bé chơi ngay trên điện thoại. Miễn phí giai đoạn đầu, bé không cần tài khoản.', // [Suy ra]
        ogLocale: 'vi_VN',
    },

    nav: {
        label: 'Điều hướng trang giới thiệu', // [Suy ra] aria-label
        features: 'Tính năng',
        how: 'Cách hoạt động',
        home: 'Chơi ở nhà', // đã bỏ "và trên lớp" (chế độ TV hoãn)
        login: 'Đăng nhập',
        tryFree: 'Dùng thử miễn phí',
        dashboard: 'Vào trang tổng quan', // [Suy ra] cô đã đăng nhập mở trang này
    },

    hero: {
        badge: 'Dành cho cô giáo dạy tiếng Anh, bé 2–10 tuổi',
        titleBefore: 'Tạo trò chơi và phiếu bài tập tiếng Anh cho bé trong ',
        titleEm: 'vài phút',
        text: 'Chọn từ trong ngân hàng từ vựng, chọn trò chơi, gửi link vào nhóm Zalo. Bé chơi ngay trên điện thoại, cô xem kết quả.', // [Suy ra]
        start: 'Bắt đầu miễn phí',
        demo: 'Xem bé chơi thử',
        free: 'Miễn phí cho cô giáo trong giai đoạn đầu. Bé không cần tài khoản.',
        phone: {
            label: 'Minh họa màn chơi của bé: nghe và chạm', // [Suy ra] aria-label
            title: 'Nghe và chạm',
            prompt: 'Cat', // từ minh họa
            options: [
                { emoji: '🐶', name: 'Con chó' },
                { emoji: '🐱', name: 'Con mèo' },
                { emoji: '🍎', name: 'Quả táo' },
                { emoji: '🐟', name: 'Con cá' },
            ],
            mimi: 'Giỏi quá!', // [Suy ra]
        },
    },

    features: {
        id: 'tinh-nang',
        title: 'Soạn một lần, dùng nhiều cách',
        soon: 'Sắp có',
        cards: [
            {
                key: 'words',
                emoji: '📚',
                title: 'Ngân hàng từ vựng',
                text: 'Mỗi từ có hình, âm thanh, phiên âm và nghĩa tiếng Việt. Cô chọn từ có sẵn hoặc tự thêm từ của mình.', // [Suy ra]
                soon: false,
            },
            {
                key: 'ai',
                emoji: '✨',
                title: 'AI soạn bài, cô duyệt',
                text: 'Mimi sẽ gợi ý bài soạn sẵn để cô duyệt. Tạo bài không bắt buộc dùng AI.', // [Suy ra]
                soon: true,
            },
            {
                key: 'games',
                emoji: '🎮',
                title: 'Game và phiếu bài tập',
                text: 'Một bộ từ, nhiều trò chơi: bé đổi trò chỉ bằng một chạm. Phiếu bài tập in ra giấy sẽ có sau.', // [Suy ra]
                soon: false,
            },
        ],
    },

    how: {
        id: 'cach-hoat-dong',
        title: 'Từ bài soạn đến bé chơi',
        stepLabel: 'Bước', // [Suy ra] dùng cho trình đọc màn hình
        steps: [
            { emoji: '✏️', title: 'Cô soạn bài', text: 'Chọn từ, chọn trò chơi.' }, // [Suy ra] mô tả
            { emoji: '💬', title: 'Gửi vào nhóm Zalo', text: 'Một link cho cả lớp.' },
            { emoji: '📱', title: 'Phụ huynh mở link', text: 'Chọn tên bé rồi đưa máy cho bé chơi.' },
            { emoji: '📊', title: 'Cô xem kết quả', text: 'Biết bé nào đã chơi, từ nào bé hay nhầm.' },
        ],
    },

    home: {
        id: 'choi-o-nha',
        title: 'Chơi ở nhà, bé chọn phong cách mình thích',
        // Chỉ 2 thẻ. KHÔNG có thẻ "Trên lớp / TV" (chế độ TV hoãn).
        cards: [
            {
                key: 'home',
                emoji: '🏠',
                title: 'Ở nhà',
                text: 'Phụ huynh mở link lớp cô gửi, chọn tên bé rồi đưa điện thoại cho bé chơi.', // [Suy ra]
            },
            {
                key: 'style',
                emoji: '🎨',
                title: 'Phong cách',
                text: 'Bé tự chọn phong cách yêu thích: cô bật vài style, bé chọn trước khi chơi.',
            },
        ],
    },

    cta: {
        title: 'Thử tạo bài đầu tiên của cô',
        text: 'Chỉ mất vài phút. Cô không cần cài đặt gì.', // [Suy ra]
        button: 'Bắt đầu miễn phí',
    },

    footer: {
        // Trang Điều khoản, Quyền riêng tư, Nguồn hình ảnh làm ở mã việc sau (H3): tạm là chữ giữ chỗ, chưa phải liên kết.
        links: ['Điều khoản', 'Quyền riêng tư', 'Nguồn hình ảnh'],
        soonHint: 'Sắp có', // [Suy ra] title của chữ giữ chỗ
        label: 'Chân trang', // [Suy ra] aria-label
    },

    demoSoon: {
        title: 'Xem bé chơi thử', // tiêu đề trang
        heading: 'Sắp có',
        text: 'Mimi đang chuẩn bị màn chơi thử cho cô. Cô quay lại sau nhé, hoặc tạo tài khoản để soạn bài đầu tiên!', // [Suy ra]
        start: 'Bắt đầu miễn phí',
        back: 'Về trang giới thiệu',
    },
} as const;
