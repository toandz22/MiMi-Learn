/**
 * Chữ tiếng Việt cho giao bài (P1.11): E1 giao bài, E2 gửi link Zalo, E3 danh sách bài đã giao.
 * Nguyên văn từ canvas E1, Share (E2), E3 và docs/screens/e-giao-bai-va-ket-qua.md; [Suy ra] là lời đề xuất.
 */
export const assignments = {
    // E3
    list: {
        pageTitle: 'Giao bài và kết quả',
        title: 'Giao bài và kết quả',
        description: 'Các bài cô đã giao, trạng thái link và số bé đã chơi.',
        assignNew: 'Giao bài mới',
        tabsLabel: 'Lọc bài đã giao theo trạng thái', // [Suy ra]
        tabs: { all: 'Tất cả', open: 'Đang mở', expired: 'Hết hạn', revoked: 'Đã thu hồi' },
        columns: { title: 'Bài', classroom: 'Lớp', kind: 'Hình thức', due: 'Hạn', played: 'Đã chơi', link: 'Link', actions: 'Thao tác' },
        kind: 'Link phụ huynh',
        status: { open: 'Đang mở', expired: 'Hết hạn', revoked: 'Đã thu hồi' },
        results: 'Kết quả',
        send: 'Gửi link',
        revoke: 'Thu hồi',
        noDue: 'Không có hạn', // [Suy ra]
        emptyAll: 'Cô chưa giao bài nào.', // [Suy ra]
        emptyTab: 'Không có bài nào ở mục này.', // [Suy ra]
        emptyText: 'Giao bài cho lớp để lấy link gửi vào nhóm Zalo.', // [Suy ra]
        pagination: 'Phân trang', // [Suy ra]
        prev: 'Trang trước',
        next: 'Trang sau',
        pageOf: 'Trang {page}/{last}', // [Suy ra]
        revokeTitle: 'Thu hồi link này?', // [Suy ra]
        revokeText: 'Phụ huynh mở link "{title}" của {classroom} sẽ thấy báo hết hạn. Kết quả bé đã làm vẫn được giữ.', // [Suy ra]
        revokeConfirm: 'Thu hồi link',
        revokeCancel: 'Giữ lại',
    },

    // E1
    create: {
        pageTitle: 'Giao bài cho lớp',
        stepTitle: 'Giao bài: {title}',
        heading: 'Giao cho ai, theo cách nào?',
        classroom: 'Lớp',
        classroomOption: '{name} ({count} bé)',
        kindLabel: 'Hình thức',
        kindTitle: 'Link cho phụ huynh',
        kindText: 'Cô gửi link vào nhóm Zalo. Phụ huynh mở link, đưa máy cho con chơi.',
        due: 'Hạn làm bài',
        dueHint: 'Link tự hết hiệu lực cuối ngày này.', // [Suy ra]
        voiceTitle: 'Giọng đọc của lần giao này', // [Suy ra] spec E1: giọng của lần giao ghi đè giọng của bài
        voiceHint: 'Mặc định lấy giọng cô đã chọn cho bài. Đổi ở đây chỉ áp cho lần giao này.', // [Suy ra]
        kidPicksName: 'Bé chọn tên trong danh sách lớp',
        kidPicksNameHint: 'Luôn bật: bé không gõ tên, chỉ chọn tên trong danh sách lớp.', // [Suy ra]
        showResults: 'Cho phụ huynh xem kết quả sau khi bé chơi',
        allowReplay: 'Cho bé chơi lại nhiều lần',
        kidPicksStyle: 'Cho bé chọn phong cách (trong các style cô đã bật ở bước chọn trò chơi)',
        submit: 'Tạo link giao bài',
        submitting: 'Đang tạo link…', // [Suy ra]
        cardTitle: 'Bài sẽ giao',
        cardMeta: '{games} · {words} từ · {age}',
        pickActivity: 'Bài giao', // [Suy ra] nhãn ô chọn bài khi vào từ danh sách (canvas chỉ vào từ D7)
        snapshotNote: 'Hệ thống chụp lại nội dung bài tại lúc giao. Nếu cô sửa bài sau đó, bài đã giao không bị đổi.',
        unpublishedNote: 'Cô đã sửa bài sau lần xuất bản gần nhất. Khi giao, Mimi chụp bản mới nhất.', // [Suy ra]
        openLinks: 'Cô đang mở {count}/{limit} link.', // [Suy ra]
        noClassTitle: 'Cô cần có lớp trước khi giao bài.', // [Suy ra]
        noClassText: 'Tạo lớp và thêm tên các bé, rồi quay lại giao bài nhé.', // [Suy ra]
        noClassAction: 'Tạo lớp',
        noActivityTitle: 'Cô chưa có bài đã xuất bản.', // [Suy ra]
        noActivityText: 'Soạn bài rồi xuất bản ở bước "Xem thử và giao", sau đó quay lại đây.', // [Suy ra]
        noActivityAction: 'Đến Bài của tôi',
    },

    // E2
    share: {
        pageTitle: 'Giao bài và gửi link vào nhóm Zalo',
        stepTitle: 'Link giao bài',
        linkTitle: 'Link của {classroom}',
        linkLabel: 'Link giao bài', // [Suy ra] nhãn cho trình đọc màn hình
        copy: 'Sao chép link',
        copied: 'Đã sao chép',
        copyFailed: 'Máy chưa cho sao chép tự động. Cô bấm giữ vào ô link để chép nhé.', // [Suy ra]
        expiryNote: 'Link hết hiệu lực sau hạn. Cô có thể thu hồi bất cứ lúc nào ở mục Giao bài và kết quả.',
        preview: 'Xem phụ huynh sẽ thấy gì',
        statusExpired: 'Link này đã hết hạn.', // [Suy ra]
        statusRevoked: 'Link này đã thu hồi. Phụ huynh mở link sẽ thấy báo hết hạn.', // [Suy ra]
        messageTitle: 'Tin nhắn mẫu cho nhóm Zalo',
        messageLabel: 'Tin nhắn mẫu',
        copyMessage: 'Sao chép tin nhắn',
        messageCopied: 'Đã sao chép tin nhắn', // [Suy ra]
        messageNote: 'Link mở được trong trình duyệt của Zalo, bố mẹ không cần cài ứng dụng.',
        whoPlayed: 'Bé nào đã chơi',
        playedCount: '{played}/{total} bé',
        legend: { played: 'Xanh: đã chơi', notPlayed: 'Xám: chưa chơi' },
        playedMark: 'đã chơi', // [Suy ra] cho trình đọc màn hình (không chỉ dựa vào màu)
        notPlayedMark: 'chưa chơi',
        noStudents: 'Lớp chưa có bé nào.', // [Suy ra]
        results: 'Xem kết quả',
        backToList: 'Về danh sách bài đã giao',
    },

    // E4 kết quả cả lớp, E5 kết quả từng bé (P1.13). Nguyên văn canvas E4, E5; [Suy ra] là lời đề xuất.
    results: {
        pageTitle: 'Kết quả bài giao',
        title: 'Kết quả: {title}',
        subtitle: '{classroom} · hạn {due}',
        subtitleNoDue: '{classroom} · không có hạn', // [Suy ra]
        download: 'Tải kết quả',
        remind: 'Nhắc nhóm Zalo',
        remindDisabledNoOne: 'Mọi bé đã chơi, không cần nhắc.', // [Suy ra]
        remindDisabledClosed: 'Link đã hết hạn hoặc đã thu hồi, cô giao lại bài để nhắc.', // [Suy ra]
        stats: {
            label: 'Số liệu của bài',
            attempts: 'Lượt làm',
            completed: 'Bé đã hoàn thành',
            score: 'Điểm trung bình',
            duration: 'Thời gian trung bình',
            none: '–',
            minutes: '{count} phút',
            seconds: '{count} giây', // [Suy ra] dưới 1 phút
        },
        words: {
            title: 'Tỷ lệ đúng theo từ',
            hint: 'Từ màu đỏ là từ nhiều bé làm sai, cô nên ôn lại.',
            low: 'nhiều bé làm sai', // [Suy ra] chữ cho trình đọc màn hình (không chỉ dựa vào màu đỏ)
            empty: 'Chưa có bé nào nộp bài nên chưa có tỷ lệ đúng.', // [Suy ra]
        },
        table: {
            label: 'Kết quả từng bé', // [Suy ra]
            student: 'Bé',
            status: 'Trạng thái',
            score: 'Điểm',
            duration: 'Thời gian',
            detail: 'Chi tiết',
            replays: '{count} lượt', // [Suy ra] bé chơi lại: hiện số lượt cạnh điểm
            empty: 'Lớp chưa có bé nào.', // [Suy ra]
            status_submitted: 'Đã nộp',
            status_playing: 'Đang làm',
            status_not_started: 'Chưa chơi',
        },
        reminder: {
            title: 'Nhắc nhóm Zalo', // [Suy ra]
            text: 'Cô sao chép tin nhắn này dán vào nhóm Zalo. Tin chỉ nhắc các bé chưa làm xong.', // [Suy ra]
            label: 'Tin nhắc cho nhóm Zalo',
            copy: 'Sao chép tin nhắn',
            copied: 'Đã sao chép tin nhắn',
            copyFailed: 'Máy chưa cho sao chép tự động. Cô bấm giữ vào tin nhắn để chép nhé.',
        },
        student: {
            pageTitle: 'Kết quả của một bé', // [Suy ra]
            title: '{name} · lượt làm {number}',
            subtitle: '{classroom} · {activity}',
            back: '← Về kết quả',
            score: 'Điểm',
            duration: 'Thời gian',
            playedWith: 'Chơi bằng',
            playMode: { parent_link: 'Link phụ huynh' },
            attemptsLabel: 'Chọn lượt làm', // [Suy ra]
            attempt: 'Lượt làm {number}',
            answersLabel: 'Từng câu của bé', // [Suy ra]
            chose: 'Bé chọn: {choice}',
            correct: 'Đúng',
            wrong: 'Sai, đáp án là {answer}',
            note: 'Đáp án đúng chỉ hiển thị cho cô. Bé chỉ thấy kết quả sau khi nộp bài. Hệ thống chấm điểm ở máy chủ.',
        },
    },

    exit: 'Thoát',
} as const;
