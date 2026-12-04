<?php

declare(strict_types=1);

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// P1.15: dọn sự kiện đo lường quá hạn lưu. Cần `php artisan schedule:run` mỗi phút (xem hướng dẫn P1.16).
Schedule::command('events:prune')->daily();
