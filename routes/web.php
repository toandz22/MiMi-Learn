<?php

declare(strict_types=1);

use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\ClassroomStudentController;
use App\Http\Controllers\ComingSoonController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Dev\DevPlayController;
use App\Http\Controllers\PlayAttemptController;
use App\Http\Controllers\PlayController;
use App\Http\Controllers\WordController;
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

// Trang thử khung chạy trò chơi (P1.07): chỉ local. ?preview=1 là chế độ xem thử (không ghi attempt).
Route::get('dev/play', DevPlayController::class)->name('dev.play');

// Màn chơi của bé và phụ huynh (P1.07): không đăng nhập, token trong link lớp. Có giới hạn tốc độ.
Route::middleware('throttle:play')->prefix('play/{token}')->where(['token' => '[A-Za-z0-9]{20,64}'])->group(function () {
    Route::get('/', [PlayController::class, 'show'])->name('play.show');
    // PUT idempotent: gửi lại khi mất mạng không tạo lượt chơi thứ hai. Miễn CSRF (bootstrap/app.php).
    Route::put('attempts/{key}', [PlayAttemptController::class, 'save'])
        ->where('key', '[A-Za-z0-9_-]{16,64}')
        ->name('play.attempts.save');
});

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

    // C1, C2 (P1.04), C6 (P1.05). Policy ở controller: cô chỉ thấy kho chung đã duyệt và từ riêng của mình,
    // và chỉ sửa được từ của chính cô. `{word}` chỉ nhận số để `words/create` không bị nuốt.
    Route::get('words', [WordController::class, 'index'])->name('words.index');
    Route::get('words/create', [WordController::class, 'create'])->name('words.create');
    // Tải ảnh có giới hạn tốc độ (xử lý ảnh tốn máy chủ).
    Route::post('words', [WordController::class, 'store'])->middleware('throttle:20,1')->name('words.store');
    Route::get('words/{word}', [WordController::class, 'show'])->whereNumber('word')->name('words.show');
    Route::get('words/{word}/edit', [WordController::class, 'edit'])->whereNumber('word')->name('words.edit');
    Route::match(['put', 'patch'], 'words/{word}', [WordController::class, 'update'])
        ->whereNumber('word')->middleware('throttle:20,1')->name('words.update');
    Route::post('words/{word}/duplicate', [WordController::class, 'duplicate'])->whereNumber('word')->name('words.duplicate');

    // Mục thanh bên chưa có: trang "Sắp có" (làm ở các mã việc sau: P1.08, P1.11).
    Route::get('activities', ComingSoonController::class)->defaults('section', 'activities')->name('activities.index');
    Route::get('assignments', ComingSoonController::class)->defaults('section', 'assignments')->name('assignments.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
