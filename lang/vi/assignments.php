<?php

declare(strict_types=1);

/** Chữ phía máy chủ cho giao bài (P1.11). Chữ trên giao diện nằm ở resources/js/lang/vi/assignments.ts. */
return [
    'attributes' => [
        'activity_id' => 'bài',
        'classroom_id' => 'lớp',
        'due_date' => 'hạn làm bài',
        'accent' => 'giọng',
        'voice_gender' => 'kiểu giọng',
        'speech_rate' => 'tốc độ đọc',
    ],

    'errors' => [
        'activity_required' => 'Cô chọn bài để giao nhé.',
        'classroom_required' => 'Cô chọn lớp để giao nhé.',
        'due_required' => 'Cô chọn hạn làm bài nhé.',
        'due_in_past' => 'Hạn làm bài không được trước hôm nay.',
        'open_link_limit' => 'Cô đang có :limit link đang mở, đã đạt hạn mức. Cô thu hồi một link cũ ở mục Giao bài và kết quả rồi giao tiếp nhé.',
    ],

    'zalo' => [
        // Nguyên văn canvas E2, điền tên bài, số phút, hạn và link.
        'message' => 'Chào các bố mẹ ạ. Cô gửi bài tiếng Anh tuần này cho các bé: :title. Bố mẹ bấm vào link, chọn tên con, rồi đưa điện thoại cho con chơi khoảng :minutes phút nhé. Bài làm xong trước :due. Link: :link',
        'no_due' => 'hết tuần này', // [Suy ra] hạn luôn có ở E1; dòng này chỉ phòng khi bản ghi cũ không có hạn
    ],

    'flash' => [
        'created' => 'Đã tạo link giao bài. Cô dán link vào nhóm Zalo nhé.',
        'revoked' => 'Đã thu hồi link. Phụ huynh mở link sẽ thấy báo hết hạn.',
    ],

    // Trang báo lỗi chung của /play/{token} (F2): CÙNG một nội dung cho token sai, hết hạn, thu hồi.
    'unavailable' => [
        'title' => 'Link này đã hết hạn',
        'text' => 'Cô giáo cần gửi lại link mới vào nhóm Zalo. Bố mẹ nhắn cô giúp con nhé.',
        'retry' => 'Thử mở lại',
        'note' => 'Thông báo này cũng hiện khi cô giáo đã thu hồi link hoặc link bị nhập sai.',
    ],

    // Thẻ xem trước link trong Zalo (Open Graph). Không có tên bé, không có thông tin lớp.
    'og' => [
        'title' => ':title · bài tiếng Anh cho bé',
        'description' => 'Bé nghe và chơi từ vựng tiếng Anh cùng Mimi. Bố mẹ mở link, chọn tên con rồi đưa máy cho con chơi nhé.',
    ],
];
