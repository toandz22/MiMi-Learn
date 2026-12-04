<?php

declare(strict_types=1);

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\ActivityPreviewController;
use App\Http\Controllers\ActivityWordController;
use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\AssignmentResultsController;
use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\ClassroomStudentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DemoPlayController;
use App\Http\Controllers\Dev\DevPlayController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PlayAttemptController;
use App\Http\Controllers\PlayController;
use App\Http\Controllers\PlayEventController;
use App\Http\Controllers\PlayResultsController;
use App\Http\Controllers\PlayRosterController;
use App\Http\Controllers\PlayStudentController;
use App\Http\Controllers\PlayStyleController;
use App\Http\Controllers\WordController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// A1. Trang giới thiệu (công khai).
Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// "Xem bé chơi thử" ở A1 (P1.12): màn chơi demo bằng bài mẫu có sẵn trong code, không cần tài khoản hay link thật, KHÔNG ghi kết quả.
Route::get('demo', DemoPlayController::class)->middleware('throttle:play')->name('demo');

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
    // Bé chọn style (P1.10, F3b): nhớ theo tên bé. Miễn CSRF như attempts (bootstrap/app.php).
    Route::put('style', [PlayStyleController::class, 'save'])->name('play.style.save');
    // P1.15: máy bé báo lỗi âm thanh (chỉ `audio_error`). Luôn 204; giới hạn riêng. Miễn CSRF như các route trên.
    Route::post('events', [PlayEventController::class, 'store'])->middleware('throttle:play-events')->name('play.events.store');
    // F1 (P1.12): danh sách bé và tên lớp, lấy riêng (không nhúng vào HTML của trang chơi).
    Route::get('roster', PlayRosterController::class)->name('play.roster');
    // F1 (P1.12): phụ huynh chọn tên bé; máy chủ nhớ trong session và trả style của bé đó. Miễn CSRF như các route trên.
    Route::post('student', [PlayStudentController::class, 'save'])->name('play.student.save');
    // F9 (P1.12): kết quả của MỘT lượt chơi, chỉ ai có khóa lượt chơi (chuỗi ngẫu nhiên nằm ở máy đã chơi) mới xem được.
    Route::get('results/{key}', [PlayResultsController::class, 'show'])
        ->where('key', '[A-Za-z0-9_-]{16,64}')
        ->name('play.results');
});

// A5. Làm quen lần đầu 3 bước (P1.02). Nằm ngoài middleware `onboarded` để cô chưa làm quen vào được.
Route::middleware(['auth', 'verified', 'teacher'])->prefix('onboarding')->name('onboarding.')->group(function () {
    Route::get('/', [OnboardingController::class, 'show'])->name('show');
    Route::put('age-bands', [OnboardingController::class, 'saveAgeBands'])->name('age-bands');
    Route::post('classroom', [OnboardingController::class, 'storeClassroom'])->name('classroom');
    Route::post('classroom/skip', [OnboardingController::class, 'skipClassroom'])->name('classroom.skip');
});

// Khu vực của cô giáo: phải đăng nhập, đã xác nhận email, là tài khoản teacher và đã làm quen lần đầu (A5).
Route::middleware(['auth', 'verified', 'teacher', 'onboarded'])->group(function () {
    // A5 bước 3
    Route::get('onboarding/done', [OnboardingController::class, 'done'])->name('onboarding.done');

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

    // Trình tạo bài không AI (P1.08): Bài của tôi, D1, bước chọn từ, D6, D7. Policy ở controller: cô chỉ thấy bài của mình.
    Route::get('activities', [ActivityController::class, 'index'])->name('activities.index');
    Route::get('activities/new', [ActivityController::class, 'create'])->name('activities.new');
    Route::get('activities/new/words', [ActivityWordController::class, 'pick'])->name('activities.pick-words');
    Route::post('activities', [ActivityController::class, 'store'])->middleware('throttle:60,1')->name('activities.store');
    Route::prefix('activities/{activity}')->whereNumber('activity')->group(function () {
        Route::get('games', [ActivityController::class, 'games'])->name('activities.games');
        // Lưu nháp tự động: nhiều lần trong phút, nhưng không vô hạn.
        Route::patch('/', [ActivityController::class, 'update'])->middleware('throttle:120,1')->name('activities.update');
        Route::put('words', [ActivityWordController::class, 'update'])->name('activities.words.update');
        Route::get('preview', [ActivityPreviewController::class, 'show'])->name('activities.preview');
        Route::get('preview/play', [ActivityPreviewController::class, 'play'])->name('activities.preview.play');
        Route::post('publish', [ActivityPreviewController::class, 'publish'])->middleware('throttle:30,1')->name('activities.publish');
    });

    // Giao bài (P1.11): E1 tạo, E2 gửi link, E3 danh sách. Policy ở controller: cô chỉ thấy bài giao cho lớp của mình.
    Route::get('assignments', [AssignmentController::class, 'index'])->name('assignments.index');
    Route::get('assignments/create', [AssignmentController::class, 'create'])->name('assignments.create');
    Route::post('assignments', [AssignmentController::class, 'store'])->middleware('throttle:30,1')->name('assignments.store');
    Route::prefix('assignments/{assignment}')->whereNumber('assignment')->group(function () {
        Route::get('share', [AssignmentController::class, 'share'])->name('assignments.share');
        Route::post('revoke', [AssignmentController::class, 'revoke'])->middleware('throttle:30,1')->name('assignments.revoke');
        // Kết quả cho cô (P1.13): E4 cả lớp, E5 từng bé, CSV. Policy `view` ở controller.
        Route::get('results', [AssignmentResultsController::class, 'show'])->name('assignments.results');
        Route::get('results/export', [AssignmentResultsController::class, 'export'])->middleware('throttle:30,1')->name('assignments.results.export');
        Route::get('results/{student}', [AssignmentResultsController::class, 'student'])->whereNumber('student')->name('assignments.results.student');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
