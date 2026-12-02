<?php

declare(strict_types=1);

use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\Classroom;
use App\Models\Student;
use Illuminate\Support\Facades\Schema;

/* Bảo mật dữ liệu trẻ em + nguyên tắc 1 (bé không có tài khoản). */

test('bảng students chỉ có các cột được phép (không họ tên, ngày sinh, ảnh, địa chỉ, SĐT, vị trí)', function () {
    $columns = collect(Schema::getColumnListing('students'))->sort()->values()->all();

    expect($columns)->toBe([
        'archived_at',
        'classroom_id',
        'code',
        'created_at',
        'display_name',
        'id',
        'preferred_style',
        'updated_at',
    ]);
});

test('bé không có tài khoản: không có email hay mật khẩu', function () {
    expect(Schema::hasColumns('students', ['email', 'password']))->toBeFalse();
});

test('xóa bé xóa luôn kết quả của bé (attempts và attempt_answers)', function () {
    $assignment = Assignment::factory()->create();
    $kept = Student::factory()->create(['classroom_id' => $assignment->classroom_id]);
    $deleted = Student::factory()->create(['classroom_id' => $assignment->classroom_id]);

    $deletedAttempt = Attempt::factory()->create(['assignment_id' => $assignment->id, 'student_id' => $deleted->id]);
    AttemptAnswer::factory()->count(3)->create(['attempt_id' => $deletedAttempt->id]);
    $keptAttempt = Attempt::factory()->create(['assignment_id' => $assignment->id, 'student_id' => $kept->id]);
    AttemptAnswer::factory()->count(2)->create(['attempt_id' => $keptAttempt->id]);

    $deleted->delete();

    expect(Attempt::query()->whereKey($deletedAttempt->id)->exists())->toBeFalse()
        ->and(AttemptAnswer::query()->where('attempt_id', $deletedAttempt->id)->count())->toBe(0)
        // kết quả của bé khác trong cùng lớp vẫn còn nguyên
        ->and(Attempt::query()->whereKey($keptAttempt->id)->exists())->toBeTrue()
        ->and(AttemptAnswer::query()->where('attempt_id', $keptAttempt->id)->count())->toBe(2);
});

test('xóa lớp xóa bé, bài giao và kết quả của lớp', function () {
    $assignment = Assignment::factory()->create();
    $attempt = Attempt::factory()->create(['assignment_id' => $assignment->id]);

    Classroom::query()->whereKey($assignment->classroom_id)->firstOrFail()->delete();

    expect(Student::query()->count())->toBe(0)
        ->and(Assignment::query()->count())->toBe(0)
        ->and(Attempt::query()->whereKey($attempt->id)->exists())->toBeFalse();
});

test('xóa tài khoản cô xóa lớp, bé, bài, bài giao và kết quả của cô', function () {
    $assignment = Assignment::factory()->create();
    Attempt::factory()->create(['assignment_id' => $assignment->id]);
    $teacher = $assignment->classroom->teacher;
    $activity = $assignment->snapshot->activity;
    $activity->forceFill(['owner_id' => $teacher->id])->save();

    $teacher->delete();

    expect(Classroom::query()->count())->toBe(0)
        ->and(Student::query()->count())->toBe(0)
        ->and(Activity::query()->count())->toBe(0)
        ->and(ActivitySnapshot::query()->count())->toBe(0)
        ->and(Assignment::query()->count())->toBe(0)
        ->and(Attempt::query()->count())->toBe(0)
        ->and(AttemptAnswer::query()->count())->toBe(0);
});
