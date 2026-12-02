<?php

declare(strict_types=1);

use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\ClassroomStudentController;
use App\Http\Controllers\ComingSoonController;
use App\Http\Controllers\DashboardController;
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

// Trang thử giọng đọc (P1.06): chỉ dành cho môi trường local, nơi khác trả 404.
Route::get('dev/speech', function () {
    abort_unless(app()->environment('local'), 404);

    return Inertia::render('dev/speech');
})->name('dev.speech');

// Khu vực của cô giáo: phải đăng nhập, đã xác nhận email, và là tài khoản teacher.
Route::middleware(['auth', 'verified', 'teacher'])->group(function () {
    // B1
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // B2, B4, B3 (P1.03). Policy ở controller: cô chỉ thấy lớp của mình.
    Route::get('classes', [ClassroomController::class, 'index'])->name('classes.index');
    Route::get('classes/create', [ClassroomController::class, 'create'])->name('classes.create');
    Route::post('classes', [ClassroomController::class, 'store'])->name('classes.store');
    Route::get('classes/{classroom}', [ClassroomController::class, 'show'])->name('classes.show');
    Route::patch('classes/{classroom}', [ClassroomController::class, 'update'])->name('classes.update');
    Route::delete('classes/{classroom}', [ClassroomController::class, 'destroy'])->name('classes.destroy');

    Route::scopeBindings()->prefix('classes/{classroom}/students')->name('classes.students.')->group(function () {
        Route::get('create', [ClassroomStudentController::class, 'create'])->name('create');
        Route::post('/', [ClassroomStudentController::class, 'store'])->name('store');
        Route::patch('{student}', [ClassroomStudentController::class, 'update'])->name('update');
        Route::delete('{student}', [ClassroomStudentController::class, 'destroy'])->name('destroy');
    });

    // Mục thanh bên chưa có: trang "Sắp có" (làm ở các mã việc sau: P1.04, P1.08, P1.11).
    Route::get('activities', ComingSoonController::class)->defaults('section', 'activities')->name('activities.index');
    Route::get('words', ComingSoonController::class)->defaults('section', 'words')->name('words.index');
    Route::get('assignments', ComingSoonController::class)->defaults('section', 'assignments')->name('assignments.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
