<?php

declare(strict_types=1);
use App\Support\Events\SentryScrubber;

/*
|--------------------------------------------------------------------------
| Sentry (P1.15)
|--------------------------------------------------------------------------
| Chỉ phía máy chủ (PHP) và CHỈ BẬT khi có `SENTRY_LARAVEL_DSN`; không có thì SDK tắt hẳn, không gửi gì.
| Không cài Sentry cho trình duyệt: màn của bé không được nhúng script bên thứ ba (CLAUDE.md).
| Lỗi phía máy bé đi qua sự kiện `audio_error` của chính hệ thống (docs/events.md).
|
| BẢO MẬT: `send_default_pii` luôn tắt (không cookie, body, header, IP); `SentryScrubber` thay token trong URL `/play/...`.
| Lệnh SQL và tham số không vào breadcrumb (có thể chứa tên bé).
*/
return [
    'dsn' => env('SENTRY_LARAVEL_DSN'),

    'release' => env('SENTRY_RELEASE'),

    'environment' => env('SENTRY_ENVIRONMENT', env('APP_ENV', 'production')),

    'sample_rate' => env('SENTRY_SAMPLE_RATE') === null ? 1.0 : (float) env('SENTRY_SAMPLE_RATE'),

    // Không đo hiệu năng (tracing) ở Phase 1.
    'traces_sample_rate' => null,

    'send_default_pii' => false,

    'before_send' => [SentryScrubber::class, 'beforeSend'],

    'before_breadcrumb' => [SentryScrubber::class, 'beforeBreadcrumb'],

    'breadcrumbs' => [
        'logs' => false,
        'cache' => false,
        'livewire' => false,
        'sql_queries' => false,
        'sql_bindings' => false,
        'queue_info' => false,
        'command_info' => false,
        'http_client_requests' => false,
        'notifications' => false,
    ],

    'tracing' => [
        'queue_job_transactions' => false,
        'queue_jobs' => false,
        'sql_queries' => false,
        'sql_bindings' => false,
        'sql_origin' => false,
        'views' => false,
        'default_integrations' => false,
        'missing_routes' => false,
    ],

    'enable_logs' => false,
    'enable_metrics' => false,
];
