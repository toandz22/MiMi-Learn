/**
 * Chữ tiếng Việt khu vực cô giáo (P1.03): thanh bên, B1 Tổng quan, B2 Danh sách lớp, B3 Chi tiết lớp,
 * B4 Tạo lớp. Câu chữ lấy nguyên văn từ docs/screens/b-tong-quan-va-lop.md và docs/screens/README.md.
 * Chữ đánh dấu [Suy ra] là lời đề xuất (docs chưa ghi câu cụ thể).
 */
export const teacher = {
    nav: {
        overview: 'Tổng quan',
        classes: 'Lớp học',
        activities: 'Bài của tôi',
        words: 'Ngân hàng từ vựng',
        assignments: 'Giao bài và kết quả',
        settings: 'Cài đặt',
        menuLabel: 'Menu của cô giáo',
        quotaTitle: 'Hạn mức tháng này',
        quotaSoon: 'Sắp có.', // [Suy ra] khối giữ chỗ, hạn mức làm ở P3
        profileRole: 'Giáo viên',
        teacherPrefix: 'Cô',
        logout: 'Đăng xuất',
    },

    comingSoon: {
        title: 'Sắp có',
        text: 'Mimi đang chuẩn bị phần này cho cô. Cô quay lại sau nhé!', // [Suy ra]
        back: 'Về tổng quan',
        sections: {
            activities: 'Bài của tôi',
            words: 'Ngân hàng từ vựng',
            assignments: 'Giao bài và kết quả',
            results: 'Kết quả của bài', // [Suy ra] E4 làm ở P1.13
        },
    },

    ageBand: {
        '2_4': '2–4 tuổi',
        '5_7': '5–7 tuổi',
        '8_10': '8–10 tuổi',
    },

    dashboard: {
        pageTitle: 'Tổng quan',
        greeting: 'Chào cô, hôm nay dạy gì ạ?',
        subtitle: 'Tạo bài mới hoặc xem các bé đã chơi bài cô giao.',
        createActivity: 'Tạo bài mới',
        stats: {
            classes: 'Lớp đang dạy',
            openAssignments: 'Bài đang giao',
            playedThisWeek: 'Bé đã chơi tuần này',
            drafts: 'Bài nháp chưa xuất bản',
        },
        assignments: {
            title: 'Bài đang giao',
            viewAll: 'Xem tất cả',
            columns: { activity: 'Bài', classroom: 'Lớp', due: 'Hạn', played: 'Bé đã chơi' },
            viewResults: 'Xem kết quả',
            noDue: 'Không có hạn', // [Suy ra]
            // Trạng thái trống cho cô mới (chưa có bài).
            emptyTitle: 'Cô chưa giao bài nào.', // [Suy ra]
            emptyText: 'Bắt đầu bằng cách tạo bài mới. Mimi sẽ giúp cô gửi link vào nhóm Zalo.', // [Suy ra]
        },
        confused: {
            title: 'Từ các bé hay nhầm',
            text: 'Gợi ý để cô ôn lại trên lớp.',
            empty: 'Khi các bé chơi bài cô giao, những từ các bé hay nhầm sẽ hiện ở đây.', // [Suy ra]
        },
    },

    classes: {
        indexTitle: 'Lớp học',
        indexSubtitle: 'Mỗi lớp có danh sách bé và link để cô gửi vào nhóm Zalo.',
        create: 'Tạo lớp mới',
        open: 'Mở lớp',
        studentsCount: '{count} bé',
        latestAssignment: 'Bài gần nhất: {title}',
        noAssignment: 'Chưa giao bài', // [Suy ra]
        emptyTitle: 'Cô chưa có lớp nào.', // [Suy ra]
        emptyText: 'Tạo lớp và thêm danh sách bé để cô giao bài cho cả lớp.', // [Suy ra]

        createTitle: 'Tạo lớp và thêm bé',
        name: 'Tên lớp',
        namePlaceholder: 'Lớp 5–7 tuổi A',
        ageBand: 'Nhóm tuổi',
        ageBandPlaceholder: 'Chọn nhóm tuổi', // [Suy ra]
        students: 'Danh sách bé (mỗi dòng một bé)',
        studentsPlaceholder: 'Bảo An\nMinh Khoa\n…',
        studentsHint: 'Chỉ nhập tên gọi hoặc mã. Không nhập họ tên đầy đủ, ngày sinh, số điện thoại.',
        save: 'Lưu lớp',
        cancel: 'Hủy',
        previewTitle: 'Xem trước danh sách',
        previewCount: '{count} bé sẽ được thêm vào lớp.',
        previewEmpty: 'Chưa có bé nào. Cô gõ tên ở ô bên cạnh, mỗi dòng một bé.', // [Suy ra]
        previewDuplicate: 'Tên trùng, tự thêm mã', // [Suy ra]
        previewProblem: {
            too_long: 'Dài quá {max} ký tự',
            phone: 'Giống số điện thoại',
            birthday: 'Giống ngày sinh',
        },
        previewTooMany: 'Lớp tối đa {max} bé.',

        addStudentsTitle: 'Thêm bé vào lớp', // [Suy ra] B4 ở chế độ thêm bé
        addStudentsSubtitle: '{name} · đang có {count} bé', // [Suy ra]
        addStudentsSave: 'Thêm bé', // [Suy ra]

        showSubtitle: '{students} bé · {assignments} bài đang giao',
        addStudent: 'Thêm bé',
        assignNew: 'Giao bài mới',
        editClass: 'Sửa lớp', // [Suy ra]
        deleteClass: 'Xóa lớp', // [Suy ra]
        tabs: { students: 'Học sinh', assignments: 'Bài đã giao', link: 'Link của lớp' },
        table: {
            name: 'Tên gọi',
            code: 'Mã',
            played: 'Bài đã chơi',
            average: 'Điểm trung bình',
            last: 'Lần chơi cuối',
            actions: 'Thao tác', // [Suy ra]
            notPlayed: 'Chưa chơi',
            none: '–',
        },
        privacyNote:
            'Về dữ liệu của bé: hệ thống chỉ lưu tên gọi hoặc mã nội bộ để cô theo dõi. Không lưu họ tên đầy đủ, ngày sinh hay số điện thoại.',
        studentsEmptyTitle: 'Lớp chưa có bé nào.', // [Suy ra]
        studentsEmptyText: 'Cô bấm “Thêm bé” và gõ tên gọi, mỗi dòng một bé.', // [Suy ra]
        assignmentsEmpty: 'Lớp chưa có bài đã giao.', // [Suy ra]
        assignmentActive: 'Đang mở', // [Suy ra]
        assignmentClosed: 'Đã đóng', // [Suy ra]
        linkTitle: 'Link của lớp', // [Suy ra]
        linkText: 'Link gửi vào nhóm Zalo được tạo khi cô giao bài cho lớp. Các link đang mở của lớp hiện ở đây.', // [Suy ra]
        linkSend: 'Gửi link',
        editStudent: 'Sửa tên bé {name}', // [Suy ra]
        deleteStudent: 'Xóa bé {name}', // [Suy ra]

        editStudentTitle: 'Sửa tên gọi', // [Suy ra]
        editStudentLabel: 'Tên gọi',
        editStudentSave: 'Lưu',
        deleteStudentTitle: 'Xóa bé khỏi lớp?', // [Suy ra]
        deleteStudentText: 'Cô xóa “{name}”? Kết quả các bài bé đã chơi cũng bị xóa và không lấy lại được.', // [Suy ra]
        deleteStudentConfirm: 'Xóa bé',
        editClassTitle: 'Sửa lớp', // [Suy ra]
        deleteClassTitle: 'Xóa cả lớp?', // [Suy ra]
        deleteClassText: 'Cô xóa lớp “{name}”? Danh sách bé, bài đã giao và kết quả của cả lớp cũng bị xóa và không lấy lại được.', // [Suy ra]
        deleteClassConfirm: 'Xóa lớp',
        saving: 'Đang lưu…',
    },
} as const;
