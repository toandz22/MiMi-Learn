/**
 * Chữ tiếng Việt cho trình tạo bài không AI (P1.08): Bài của tôi, D1 chọn cách tạo bài, bước chọn từ,
 * D6 chọn trò chơi và cài đặt, D7 xem thử. Câu chữ lấy nguyên văn từ docs/screens/d-soan-bai.md;
 * chữ đánh dấu [Suy ra] là lời đề xuất (docs chưa ghi câu cụ thể).
 */
export const activities = {
    title: 'Bài của tôi',
    description: 'Các bài cô đã soạn. Bài nháp tự lưu, cô quay lại chỉnh bất cứ lúc nào.', // [Suy ra]
    create: 'Tạo bài mới',

    list: {
        tabs: { draft: 'Nháp', published: 'Đã xuất bản' },
        tabsLabel: 'Lọc bài theo trạng thái', // [Suy ra]
        emptyDraftTitle: 'Cô chưa có bài nháp nào.', // [Suy ra]
        emptyDraftText: 'Bắt đầu bằng cách chọn từ trong ngân hàng từ vựng. Mimi sẽ giúp cô ghép thành trò chơi.', // [Suy ra]
        emptyPublishedTitle: 'Cô chưa xuất bản bài nào.', // [Suy ra]
        emptyPublishedText: 'Bài xuất bản rồi mới giao được cho lớp.', // [Suy ra]
        words: '{count} từ',
        games: '{count} trò',
        updated: 'Sửa lần cuối {date}',
        version: 'Bản {version}',
        unpublishedChanges: 'Có thay đổi chưa xuất bản',
        edit: 'Chỉnh bài',
        preview: 'Xem thử',
        pagination: 'Phân trang danh sách bài', // [Suy ra]
        prev: 'Trang trước',
        next: 'Trang sau',
    },

    steps: {
        exit: 'Thoát',
        label: 'Các bước soạn bài', // [Suy ra]
        content: '1. Nội dung',
        edit: '2. Chỉnh sửa',
        output: '3. Đầu ra',
        preview: '4. Xem thử và giao',
        soon: 'Sắp có', // Phase 1 chưa có D5 (sửa câu chi tiết)
        titleLabel: 'Tên bài',
        untitled: 'Bài chưa đặt tên', // [Suy ra]
        saving: 'Đang lưu…',
        saved: 'Đã lưu nháp',
        error: 'Chưa lưu được. Cô kiểm tra mạng rồi thử lại nhé.', // [Suy ra]
    },

    d1: {
        title: 'Cô muốn bắt đầu thế nào?',
        subtitle: 'Cả ba cách đều cho ra cùng một bài, chơi được như game và in được thành phiếu.',
        soon: 'Sắp có',
        manual: {
            title: 'Tự chọn từ',
            // [Suy ra] bản gốc "tự sắp xếp câu hỏi" (D5) chưa có ở Phase 1 nên không hứa.
            text: 'Cô chọn từng từ trong ngân hàng từ vựng rồi chọn trò chơi cho bé.',
            hint: 'Phù hợp khi bám sát giáo trình',
            action: 'Chọn từ',
        },
        ai: {
            title: 'Nhờ AI soạn',
            text: 'Cô nói chủ đề và độ tuổi. AI ghép từ trong ngân hàng thành bản nháp để cô duyệt.',
            hint: 'Nhanh nhất, phù hợp khi cần bài mới',
        },
        library: {
            title: 'Lấy từ thư viện',
            text: 'Chọn bài đã kiểm duyệt, sao chép về rồi chỉnh theo lớp của cô.',
            hint: 'Phù hợp khi muốn bài có sẵn',
        },
        selected: 'Cô đã chọn {count} từ ở ngân hàng từ vựng. Bấm "Tự chọn từ" để dùng tiếp các từ đó.', // [Suy ra]
    },

    pick: {
        title: 'Chọn từ cho bài',
        description: 'Cô chọn các từ bé sẽ học. Cả bộ từ dùng cho mọi trò trong bài.', // [Suy ra]
        selected: 'Đã chọn {count} từ',
        continue: 'Tiếp tục: chọn trò chơi',
        save: 'Lưu bộ từ',
        saving: 'Đang lưu…',
        needWord: 'Cô chọn ít nhất 1 từ để tiếp tục.', // [Suy ra]
        minHint: 'Bài cần ít nhất {min} từ mới xuất bản được.', // [Suy ra]
        editing: 'Đang đổi bộ từ của bài "{title}".',
        back: 'Quay lại chỉnh',
    },

    d6: {
        pageTitle: 'Chọn trò chơi và cài đặt',
        words: {
            title: 'Từ trong bài',
            count: '{count} từ',
            change: 'Chọn lại từ',
        },
        games: {
            title: 'Chọn trò chơi cho bé',
            hint: 'Không phải câu hỏi nào cũng hợp mọi trò. Mình chỉ hiện trò hợp với bài này.',
            chosen: 'Bé sẽ chơi {count} trò, theo thứ tự học.', // [Suy ra]
            none: 'Cô chọn ít nhất 1 trò để xuất bản bài.', // [Suy ra]
            names: { N2: 'Thẻ học từ', N1: 'Nghe và chạm', M1: 'Ghép cặp', M6: 'Đúng hay sai', L1: 'Trắc nghiệm chữ' },
            // Mô tả ngắn dưới tên trò (canvas D6).
            descriptions: {
                N1: 'Bé nghe từ rồi chạm vào hình đúng.',
                M6: 'Hình và từ có khớp nhau không?',
                M1: 'Nối từ với hình tương ứng.',
                N2: 'Lật thẻ để nghe và xem nghĩa.',
                L1: 'Chọn nghĩa đúng trong các đáp án.',
            },
            selectedMark: 'Đã chọn', // [Suy ra] canvas chỉ đổi màu thẻ; thêm chữ cho trình đọc màn hình
            needs: {
                N2: 'Không chấm điểm',
                N1: 'Cần hình + giọng đọc',
                M1: 'Từ 3 từ trở lên',
                M6: 'Cần hình',
                L1: 'Cho bé đã đọc được',
            },
            // Lý do mờ trò (tiếng Việt, máy chủ chỉ trả mã).
            reasons: {
                min_words: 'Cần từ {min} từ trở lên, bài đang có {count} từ.',
                missing_images: 'Còn {count} từ chưa có hình.',
                missing_voice: 'Còn {count} từ chưa có giọng đọc.',
            },
            unavailable: 'Chưa dùng được', // [Suy ra]
        },
        style: {
            title: 'Visual style cho bé',
            hint: 'Cô bật những style bé được chọn. Trước khi chơi, bé chọn một style trong số đó, máy nhớ theo tên bé. Câu hỏi và đáp án không đổi. Mimi vẫn đồng hành ở mọi style.',
            kidCanPick: 'Cho bé tự chọn style',
            kidCanPickOn: 'Bật',
            kidCanPickOff: 'Tắt',
            kidNoteOn: 'Bé chọn trong các style cô bật bên dưới. Máy nhớ lựa chọn theo tên bé.',
            kidNoteOff: 'Tắt: mọi bé chơi với style mặc định.',
            defaultLabel: 'Style mặc định (bé thấy style này đầu tiên)',
            count: 'Style bé được chọn: {count} trên {total}',
            countHint: '(chạm vào ô để bật hoặc tắt)',
            // Chín style của canvas; chỉ `mimi` và `forest` (Rừng xanh) dùng được ở Phase 1, các style còn lại báo "Sắp có".
            names: {
                mimi: 'Mặc định Mimi (hồng và xanh ngọc)',
                forest: 'Rừng xanh',
                ocean: 'Đại dương',
                space: 'Vũ trụ',
                princess: 'Công chúa kẹo ngọt',
                farm: 'Nông trại',
                dino: 'Khủng long',
                city: 'Thành phố xe cộ',
                pencil: 'Tranh bút chì',
            },
            shortNames: { mimi: 'Mặc định Mimi' },
            tileDefault: 'Mặc định',
            tileOn: 'Bé được chọn',
            tileOff: 'Không bật',
            tileSoon: 'Sắp có',
            noSample: 'Style này chưa có màn mẫu, sẽ dựng ở bước sau (Phase 1, mã P1.10).', // [Suy ra] canvas dẫn tới K1–K8, app chưa có
            preview: 'Bé sẽ thấy: {style}',
            ageHint:
                'Gợi ý: bé 2–4 tuổi hợp Rừng xanh, Nông trại, Đại dương; bé 8–10 hợp Vũ trụ, Khủng long, Tranh bút chì. Style mặc định luôn nằm trong danh sách bé được chọn.',
        },
        settings: {
            title: 'Cài đặt',
            titleGame: 'Cài đặt: {game}',
            titleMany: 'Cài đặt: cả {count} trò', // [Suy ra] canvas chọn một trò; app cho chọn nhiều trò
            shuffleQuestions: 'Trộn thứ tự câu hỏi',
            shuffleOptions: 'Trộn thứ tự đáp án',
            timeLimit: 'Giới hạn thời gian mỗi câu',
            sound: 'Bật âm thanh',
            showExplanation: 'Hiện lời giải sau mỗi câu',
            soon: 'Sắp có',
        },
        voice: {
            title: 'Giọng đọc của bài',
            hint: 'Mặc định lấy từ Cài đặt tài khoản. Cô đổi riêng cho bài này nếu cần.',
            note: 'Bản thử: nghe bằng giọng có sẵn trên máy của cô. Bản chính thức dùng dịch vụ đọc chất lượng cao hơn.',
        },
        actions: {
            preview: 'Xem thử trò chơi',
            worksheet: 'Làm phiếu bài tập A4',
            soon: 'Sắp có',
            saving: 'Đang lưu…',
        },
    },

    d7: {
        pageTitle: 'Xem thử trước khi giao',
        title: 'Xem thử trước khi giao',
        subtitlePhone: 'Đây là màn bé sẽ thấy trên điện thoại.',
        subtitleTablet: 'Đây là màn bé sẽ thấy trên máy tính bảng.', // [Suy ra]
        devicePhone: 'Điện thoại',
        deviceTablet: 'Máy tính bảng',
        deviceLabel: 'Thiết bị xem thử', // [Suy ra]
        frameTitle: 'Màn chơi xem thử', // [Suy ra]
        notRecorded: 'Xem thử không lưu kết quả của bé.', // [Suy ra]
        checklist: {
            title: 'Kiểm tra trước khi giao',
            images: 'Có hình cho {have}/{total} từ',
            voice: 'Có giọng {accent} cho {have}/{total} từ',
            words: 'Có ít nhất {min} từ ({count} từ)', // [Suy ra]
            games: 'Có ít nhất 1 trò chơi hợp bài', // [Suy ra]
            missing: 'Từ còn thiếu:',
            fix: 'Cô bổ sung ở ngân hàng từ vựng, hoặc chọn các trò không cần hình.', // [Suy ra]
            okMark: 'Đạt',
            warnMark: 'Chưa đạt',
        },
        games: 'Trò chơi: {games}',
        noGames: 'Chưa có trò nào hợp bài.', // [Suy ra]
        publish: 'Xuất bản bài',
        publishing: 'Đang xuất bản…',
        publishAgain: 'Xuất bản bản mới',
        assign: 'Giao bài cho lớp',
        assignHint: 'Cô xuất bản bài trước, rồi giao cho lớp.', // [Suy ra]
        playFull: 'Chơi thử đầy đủ',
        back: 'Quay lại chỉnh',
        statusPublished: 'Đã xuất bản (bản {version})',
        statusDraft: 'Bài nháp, chưa xuất bản',
        unpublished: 'Cô đã sửa bài sau lần xuất bản gần nhất. Bài đã giao không đổi; cô xuất bản lại để bản mới đến lớp.', // [Suy ra]
        frozenNote: 'Khi xuất bản, Mimi chụp lại bài. Cô sửa bài sau đó thì bài đã giao vẫn giữ nguyên.', // [Suy ra]
        publishError: 'Chưa xuất bản được.', // [Suy ra]
    },
} as const;
