<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// Trang mẫu design system (P0.02): chỉ dành cho môi trường local, nơi khác trả 404.
Route::get('design-system', function () {
    abort_unless(app()->environment('local'), 404);

    return Inertia::render('design-system');
})->name('design-system');

// Khu vực của cô giáo: phải đăng nhập, đã xác nhận email, và là tài khoản teacher.
Route::middleware(['auth', 'verified', 'teacher'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
