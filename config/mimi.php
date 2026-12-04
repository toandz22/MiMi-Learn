<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Hạn mức giai đoạn đầu (P1.11)
    |--------------------------------------------------------------------------
    | Màn H2 (Hạn mức) chưa có, nên hạn mức "link đang mở" của mỗi cô lấy từ đây.
    | Số 10 theo số minh họa trên canvas H2; Toàn chốt số thật ở P3.
    */
    'limits' => [
        'open_links' => (int) env('MIMI_LIMIT_OPEN_LINKS', 10),
    ],

    /*
    |--------------------------------------------------------------------------
    | Link giao bài
    |--------------------------------------------------------------------------
    | `timezone`: "Hạn làm bài" là một NGÀY; link hết hiệu lực cuối ngày đó theo giờ Việt Nam.
    | `miss_limit`: số lần mở link sai/hết hạn/thu hồi tối đa mỗi phút từ một địa chỉ IP (chống dò token).
    */
    'assignments' => [
        'timezone' => env('MIMI_ASSIGNMENT_TIMEZONE', 'Asia/Ho_Chi_Minh'),
        'default_days' => 7,
        'miss_limit' => (int) env('MIMI_PLAY_MISS_LIMIT', 20),
    ],

    /*
    |--------------------------------------------------------------------------
    | Kết quả cho cô (P1.13)
    |--------------------------------------------------------------------------
    | `low_word_percent`: từ có tỷ lệ đúng DƯỚI mức này (%) tô đỏ ở E4 ("nhiều bé làm sai, cô nên ôn lại").
    | [Suy ra] canvas chỉ tô fish 52% và để rabbit 68% màu hồng; 60 nằm giữa hai số đó.
    */
    'results' => [
        'low_word_percent' => (int) env('MIMI_RESULTS_LOW_WORD_PERCENT', 60),
    ],

    /*
    |--------------------------------------------------------------------------
    | Đo lường (P1.15)
    |--------------------------------------------------------------------------
    | `retention_days`: số ngày giữ sự kiện đo lường (lệnh `events:prune` xóa phần cũ hơn).
    | [Suy ra] 90 ngày; P0.05 (pháp lý) có thể đổi con số này.
    */
    'events' => [
        'retention_days' => (int) env('MIMI_EVENTS_RETENTION_DAYS', 90),
    ],
];
