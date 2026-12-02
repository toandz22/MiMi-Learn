/**
 * Chữ tiếng Việt cho các màn vào hệ thống (A2 đăng nhập, A3 đăng ký, A4 quên mật khẩu, đặt lại mật khẩu,
 * xác nhận email). Câu chữ lấy nguyên văn từ docs/screens/a-vao-he-thong.md.
 * Đoạn nào là lời đề xuất (docs ghi "mô tả" nhưng không nêu câu) thì đánh dấu [Suy ra].
 * Chỗ có {email} sẽ được thay bằng hàm `fmt` ở `@/lang`.
 */
export const auth = {
    panel: {
        // Nửa trái (nền xanh ngọc nhạt) của A2 và A3.
        signIn: {
            title: 'Soạn bài tiếng Anh cho bé trong vài phút',
            text: 'Chọn từ, chọn trò chơi, gửi link vào nhóm Zalo. Bé chơi ngay trên điện thoại, cô xem kết quả.', // [Suy ra]
        },
        signUp: {
            title: 'Một bài soạn, dùng được nhiều cách',
            text: 'Từ một bộ từ, bé đổi trò chơi chỉ bằng một chạm. Cô soạn một lần.', // [Suy ra]
        },
        illustrations: {
            cat: 'Con mèo',
            dog: 'Con chó',
            apple: 'Quả táo',
            fish: 'Con cá',
        },
        free: 'Miễn phí cho cô giáo trong giai đoạn đầu.',
        logoLabel: 'Về trang giới thiệu',
    },

    // Lời Mimi ở nửa trái (bong bóng thoại). Chữ đề xuất [Suy ra].
    mimi: {
        greetSignIn: 'Chào cô! Mimi đợi cô nãy giờ nè.',
        greetSignUp: 'Cô ơi, vào soạn bài cùng Mimi nhé!',
        greetForgot: 'Đừng lo, Mimi giúp cô lấy lại mật khẩu.',
        ready: 'Sẵn sàng rồi! Cô bấm nút nha.',
        oops: 'Ối, chưa được rồi. Cô xem lại giúp Mimi nhé!',
        working: 'Cô đợi Mimi một chút nha…',
        sent: 'Mimi đã gửi thư rồi nè!',
    },

    login: {
        pageTitle: 'Đăng nhập',
        title: 'Đăng nhập',
        description: 'Chào cô, mời cô vào soạn bài.',
        email: 'Email',
        password: 'Mật khẩu',
        remember: 'Ghi nhớ đăng nhập',
        forgot: 'Quên mật khẩu?',
        submit: 'Đăng nhập',
        noAccount: 'Chưa có tài khoản?',
        register: 'Đăng ký miễn phí',
        backToLanding: 'Về trang giới thiệu',
    },

    register: {
        pageTitle: 'Đăng ký',
        title: 'Tạo tài khoản cho cô',
        description: 'Chỉ mất một phút. Bé không cần tài khoản.',
        name: 'Tên hiển thị của cô',
        email: 'Email',
        password: 'Mật khẩu',
        passwordHint: 'Ít nhất 8 ký tự.',
        school: 'Trường hoặc trung tâm (không bắt buộc)',
        termsPrefix: 'Tôi đồng ý với',
        terms: 'Điều khoản',
        termsAnd: 'và',
        childData: 'Chính sách dữ liệu của trẻ',
        submit: 'Tạo tài khoản',
        hasAccount: 'Đã có tài khoản?',
        login: 'Đăng nhập',
    },

    forgot: {
        pageTitle: 'Quên mật khẩu',
        title: 'Quên mật khẩu?',
        description: 'Cô nhập email đã đăng ký. Hệ thống sẽ gửi link đặt lại mật khẩu.',
        email: 'Email',
        submit: 'Gửi link đặt lại',
        back: 'Quay lại đăng nhập',
        // Trạng thái "đã gửi": luôn hiện dù email có tồn tại hay không (không lộ email).
        sentTitle: 'Cô kiểm tra email nhé',
        sentText: 'Mình đã gửi link đặt lại mật khẩu tới {email}. Link có hiệu lực trong thời gian ngắn. Nếu không thấy, cô xem trong thư rác.',
        sentBack: 'Về trang đăng nhập',
        mailIcon: 'Thư',
    },

    reset: {
        pageTitle: 'Đặt lại mật khẩu',
        title: 'Đặt mật khẩu mới',
        description: 'Cô nhập mật khẩu mới cho tài khoản của mình.', // [Suy ra] (màn không có trên canvas)
        email: 'Email',
        password: 'Mật khẩu mới',
        passwordHint: 'Ít nhất 8 ký tự.',
        passwordConfirmation: 'Nhập lại mật khẩu mới',
        submit: 'Lưu mật khẩu mới',
        back: 'Quay lại đăng nhập',
    },

    verify: {
        pageTitle: 'Xác nhận email',
        title: 'Cô kiểm tra email nhé',
        description: 'Cô cần xác nhận email trước khi vào soạn bài.', // [Suy ra]
        text: 'Mình đã gửi link xác nhận tới {email}. Cô bấm vào link trong email để tiếp tục. Nếu không thấy, cô xem trong thư rác.',
        resent: 'Mình đã gửi lại link xác nhận. Cô kiểm tra email nhé.',
        resend: 'Gửi lại email xác nhận',
        logout: 'Đăng xuất',
        mailIcon: 'Thư',
    },
} as const;
