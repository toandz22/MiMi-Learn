<?php

declare(strict_types=1);

/** Chữ phía máy chủ cho trình tạo bài (P1.08). Chữ trên giao diện nằm ở resources/js/lang/vi/activities.ts. */
return [
    // [Suy ra] tên tạm của bài mới, cô đổi ở thanh bước.
    'default_title' => 'Bài mới ngày :date',

    'errors' => [
        'no_words' => 'Cô chọn ít nhất 1 từ để tạo bài nhé.',
        'too_many_words' => 'Một bài có tối đa :max từ. Cô bớt vài từ rồi thử lại nhé.',
        'word_unavailable' => 'Có từ không còn trong ngân hàng từ của cô. Cô chọn lại từ nhé.',
        'blocker_min_words' => 'Bài cần ít nhất :min từ mới xuất bản được.',
        'blocker_no_games' => 'Bài cần ít nhất 1 trò chơi hợp với bộ từ mới xuất bản được. Cô chọn trò ở bước "Đầu ra" nhé.',
    ],

    'flash' => [
        'published' => 'Đã xuất bản bài (bản :version). Cô có thể giao bài cho lớp.',
        'words_saved' => 'Đã lưu bộ từ của bài.',
    ],
];
