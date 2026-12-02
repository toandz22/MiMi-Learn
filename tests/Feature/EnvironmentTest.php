<?php

declare(strict_types=1);

// P0.01: kiểm môi trường dự án đúng cấu hình đã chốt (tên, locale, múi giờ, MySQL, driver database).

test('trang chủ mở được', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('welcome'));
});

test('cấu hình ứng dụng: tên, ngôn ngữ vi, múi giờ Việt Nam', function () {
    expect(config('app.name'))->toBe('Mimi Learn')
        ->and(config('app.locale'))->toBe('vi')
        ->and(config('app.timezone'))->toBe('Asia/Ho_Chi_Minh');
});

test('MySQL dùng utf8mb4', function () {
    expect(config('database.connections.mysql.charset'))->toBe('utf8mb4')
        ->and(config('database.connections.mysql.collation'))->toBe('utf8mb4_unicode_ci');
});

test('.env.example trỏ MySQL mimi_learn, queue và session dùng driver database', function () {
    $env = collect(file(base_path('.env.example'), FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES))
        ->reject(fn (string $line) => str_starts_with(trim($line), '#') || ! str_contains($line, '='))
        ->mapWithKeys(function (string $line) {
            [$key, $value] = explode('=', $line, 2);

            return [$key => trim($value, " \"'")];
        });

    expect($env['APP_NAME'])->toBe('Mimi Learn')
        ->and($env['APP_LOCALE'])->toBe('vi')
        ->and($env['APP_TIMEZONE'])->toBe('Asia/Ho_Chi_Minh')
        ->and($env['DB_CONNECTION'])->toBe('mysql')
        ->and($env['DB_DATABASE'])->toBe('mimi_learn')
        ->and($env['DB_CHARSET'])->toBe('utf8mb4')
        ->and($env['QUEUE_CONNECTION'])->toBe('database')
        ->and($env['SESSION_DRIVER'])->toBe('database');
});
