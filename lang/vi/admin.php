<?php

declare(strict_types=1);

// Chữ của trang quản trị /admin (màn I1–I3, P1.14). Chữ lấy nguyên văn từ docs/screens/i-quan-tri.md.
return [
    'brand' => 'Mimi Learn · Quản trị',
    'brand_tag' => 'Quản trị',
    'logout' => 'Đăng xuất',

    'dashboard' => [
        'nav' => 'Tổng quan',
        'title' => 'Tổng quan quản trị',
        'subheading' => 'Những việc cần xử lý để thư viện luôn sạch và đúng giấy phép.',
        'stats' => [
            'pending_images' => 'Hình chờ duyệt',
            'library_pending' => 'Bài thư viện chờ duyệt',
            'reports' => 'Báo cáo nội dung',
            'soon' => 'Có ở bản sau',
            'no_voice' => 'Từ chưa có giọng Anh–Anh',
            'new_teachers' => 'Giáo viên mới tuần này',
        ],
        'todo' => [
            'heading' => 'Việc cần làm',
            'task' => 'Việc',
            'type' => 'Loại',
            'open' => 'Mở',
            'empty' => 'Hiện chưa có việc nào cần xử lý.',
            'review_images' => 'Duyệt :count hình mới thêm',
            'create_voices' => 'Tạo giọng đọc cho :count từ',
            'type_image' => 'Hình',
            'type_audio' => 'Âm thanh',
        ],
    ],

    // Đo lường (P1.15, docs/events.md): chữ do mình đặt (canvas chưa vẽ màn này).
    'measurement' => [
        'nav' => 'Đo lường',
        'title' => 'Đo lường',
        'subheading' => 'Phụ huynh và bé có dùng không, và giọng đọc lỗi ở loại máy nào. Chỉ có số đếm, không có tên bé.',
        'totals_title' => 'Số sự kiện',
        'event' => 'Sự kiện',
        'events' => [
            'link_opened' => 'Mở link',
            'student_picked' => 'Chọn bé',
            'attempt_started' => 'Bắt đầu chơi',
            'attempt_completed' => 'Hoàn thành',
        ],
        'd7' => '7 ngày qua',
        'd30' => '30 ngày qua',
        'd30_short' => 'trong 30 ngày',
        'completion_rate' => 'Tỷ lệ hoàn thành',
        'day' => 'Ngày',
        'audio_title' => 'Lỗi âm thanh theo máy',
        'audio_empty' => 'Chưa có lỗi âm thanh nào được báo.',
        'col_os' => 'Hệ điều hành',
        'col_browser' => 'Trình duyệt',
        'col_kind' => 'Loại lỗi',
        'col_errors' => 'Số lỗi',
        'col_opens' => 'Lượt mở link của máy này',
        'footer' => 'Số liệu giữ :days ngày. Mỗi lần tải lại trang link tính thêm một lượt mở.',
        'pruned' => 'Đã xóa :count sự kiện cũ hơn :days ngày.',
        'os' => [
            'android' => 'Android',
            'ios' => 'iPhone/iPad',
            'windows' => 'Windows',
            'macos' => 'macOS',
            'linux' => 'Linux',
            'other' => 'Khác',
        ],
        'browser' => [
            'chrome' => 'Chrome',
            'safari' => 'Safari',
            'firefox' => 'Firefox',
            'edge' => 'Edge',
            'samsung' => 'Samsung Internet',
            'zalo' => 'Trình duyệt trong Zalo',
            'facebook' => 'Trình duyệt trong Facebook',
            'other' => 'Khác',
        ],
        'kinds' => [
            'unsupported' => 'Máy không hỗ trợ giọng đọc',
            'no_voice' => 'Không có giọng tiếng Anh',
            'blocked' => 'Bị chặn tự phát',
            'playback_error' => 'Lỗi khi phát',
            'unknown' => 'Không rõ',
        ],
    ],

    'words' => [
        'nav' => 'Từ vựng',
        'model' => 'từ',
        'plural' => 'Từ vựng',
        'title' => 'Ngân hàng từ vựng',
        'subheading' => 'Mỗi từ có hình, phiên âm, nghĩa, giọng đọc và giấy phép hình.',
        'create' => 'Thêm từ mới',
        'search' => 'Tìm từ',
        'footer' => 'Hình chưa rõ giấy phép không được dùng trong bài của cô giáo.',
        'tabs' => [
            'all' => 'Tất cả',
            '2_4' => '2–4 tuổi',
            '5_7' => '5–7 tuổi',
            '8_10' => '8–10 tuổi',
            'pending' => 'Chờ duyệt ảnh',
        ],
        'columns' => [
            'image' => 'Hình',
            'headword' => 'Từ',
            'ipa' => 'Phiên âm',
            'meaning' => 'Nghĩa',
            'voice_gb' => 'Giọng Anh–Anh',
            'license' => 'Giấy phép hình',
            'status' => 'Trạng thái',
        ],
        'voice_yes' => 'Đã có',
        'voice_no' => 'Chưa có',
        'no_image' => 'Chưa có hình',
        'filter_no_voice' => 'Chưa có giọng Anh–Anh',
        'filters' => [
            'status' => 'Trạng thái',
            'license' => 'Giấy phép hình',
            'topic' => 'Chủ đề',
        ],
        'edit' => 'Sửa',
        'created' => 'Đã thêm từ.',
        'saved' => 'Đã lưu.',
        'edit_title' => 'Sửa từ: :word',
        'back' => '← Về ngân hàng từ vựng',
        'cancel' => 'Hủy',
        'form' => [
            'info' => 'Thông tin từ',
            'headword' => 'Từ',
            'ipa_gb' => 'Phiên âm (Anh–Anh)',
            'meaning' => 'Nghĩa tiếng Việt',
            'pos' => 'Loại từ',
            'topic' => 'Chủ đề',
            'age_bands' => 'Nhóm tuổi',
            'image' => 'Hình minh họa',
            'image_current' => 'Hình hiện tại',
            'image_none' => 'Từ này chưa có hình.',
            'image_upload' => 'Thay hình',
            'image_help' => 'JPG, PNG hoặc WebP, tối đa 5 MB. Hệ thống tự nén thành WebP dưới 200 KB. Thay hình thì từ đã duyệt quay về “Chờ duyệt ảnh”.',
            'license' => 'Giấy phép',
            'source_url' => 'Đường dẫn nguồn',
            'author' => 'Tác giả',
            'attribution' => 'Bắt buộc ghi nguồn khi hiển thị',
            'voice' => 'Giọng đọc',
            'voice_gb' => 'Anh–Anh',
            'voice_us' => 'Anh–Mỹ',
            'voice_note' => 'Tạo giọng đọc bằng giọng máy sẽ có ở bước chọn nhà cung cấp giọng đọc (Phase 2).',
            'status' => 'Trạng thái',
            'rejection' => 'Lý do đã từ chối hình',
        ],
    ],

    'actions' => [
        'save' => 'Lưu',
        'approve' => 'Duyệt và công khai',
        'reject' => 'Từ chối hình',
        'reject_confirm' => 'Từ chối',
        'reject_reason' => 'Lý do từ chối',
        'reject_reason_help' => 'Ghi để người thêm hình biết cần sửa gì.',
    ],

    'notify' => [
        'approved' => 'Đã duyệt và công khai.',
        'rejected' => 'Đã từ chối hình, từ chuyển sang “Cần sửa”.',
        'not_publishable' => 'Chưa công khai được',
    ],

    'reject' => [
        'reason_required' => 'Cần ghi lý do từ chối (ít nhất 3 ký tự).',
    ],

    'image' => [
        'invalid' => 'Tệp này không phải ảnh JPG, PNG hoặc WebP hợp lệ.',
        'license_required' => 'Chọn giấy phép cho hình mới.',
    ],

    'problems' => [
        'no_image' => 'Từ chưa có hình.',
    ],

    'license_problem' => [
        'missing_author' => 'Hình thiếu tên tác giả.',
        'missing_source_url' => 'Hình thiếu đường dẫn nguồn.',
        'attribution_not_enabled' => 'Giấy phép này bắt buộc ghi nguồn: bật “Bắt buộc ghi nguồn khi hiển thị”.',
    ],

    'word_status' => [
        'pending_review' => 'Chờ duyệt ảnh',
        'approved' => 'Đã duyệt',
        'needs_fix' => 'Cần sửa',
        'hidden' => 'Đã ẩn',
    ],

    'license' => [
        'cc0' => 'CC0',
        'cc_by' => 'CC BY',
        'cc_by_sa' => 'CC BY-SA',
        'pexels_license' => 'Pexels License',
        'pixabay_license' => 'Pixabay License',
        'self_made' => 'Tự tạo trong hệ thống',
    ],

    // Nhãn ngắn trong bảng danh sách (I2).
    'license_short' => [
        'cc0' => 'CC0',
        'cc_by' => 'CC BY, cần ghi nguồn',
        'cc_by_sa' => 'CC BY-SA, cần ghi nguồn',
        'pexels_license' => 'Pexels License',
        'pixabay_license' => 'Pixabay License',
        'self_made' => 'Tự tạo',
    ],

    'age_band' => [
        '2_4' => '2–4 tuổi',
        '5_7' => '5–7 tuổi',
        '8_10' => '8–10 tuổi',
    ],

    'pos' => [
        'noun' => 'Danh từ',
        'verb' => 'Động từ',
        'adjective' => 'Tính từ',
        'adverb' => 'Trạng từ',
        'preposition' => 'Giới từ',
        'pronoun' => 'Đại từ',
        'determiner' => 'Từ hạn định',
        'numeral' => 'Số từ',
        'interjection' => 'Thán từ',
        'phrase' => 'Cụm từ',
    ],
];
