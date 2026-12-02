<?php

declare(strict_types=1);

use App\Enums\PlayMode;
use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Student;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Schema;

/* Nguyên tắc 2: kết quả trỏ bản chụp cố định, không trỏ bài đang sửa. */

test('attempts không có cột activity_id: chỉ trỏ snapshot', function () {
    expect(Schema::hasColumn('attempts', 'activity_id'))->toBeFalse()
        ->and(Schema::hasColumn('attempts', 'activity_snapshot_id'))->toBeTrue();
});

test('attempt trỏ đúng snapshot của bài đã giao', function () {
    $assignment = Assignment::factory()->create();

    $attempt = Attempt::factory()->create(['assignment_id' => $assignment->id]);

    expect($attempt->activity_snapshot_id)->toBe($assignment->activity_snapshot_id)
        ->and($attempt->snapshot->is($assignment->snapshot))->toBeTrue()
        ->and($attempt->assignment->snapshot->is($attempt->snapshot))->toBeTrue();
});

test('DB không cho attempt trỏ snapshot khác với snapshot của assignment', function () {
    $assignment = Assignment::factory()->create();
    $otherSnapshot = ActivitySnapshot::factory()->create();

    $attempt = Attempt::factory()->make([
        'assignment_id' => $assignment->id,
        'student_id' => Student::factory()->create(['classroom_id' => $assignment->classroom_id])->id,
        'activity_snapshot_id' => $otherSnapshot->id,
    ]);

    expect(fn () => $attempt->save())->toThrow(QueryException::class);
    expect(Attempt::query()->count())->toBe(0);
});

test('sửa bài sau khi publish không đổi bản chụp đã giao', function () {
    $activity = Activity::factory()->create(['title' => 'Bài gốc', 'games' => ['N1']]);
    $snapshot = ActivitySnapshot::factory()->create([
        'activity_id' => $activity->id,
        'payload' => ['title' => 'Bài gốc', 'games' => ['N1']],
    ]);
    $assignment = Assignment::factory()->create(['activity_snapshot_id' => $snapshot->id]);
    $attempt = Attempt::factory()->create(['assignment_id' => $assignment->id]);

    $activity->update(['title' => 'Bài đã sửa', 'games' => ['N1', 'M6']]);

    expect($attempt->fresh()->snapshot->payload)->toBe(['title' => 'Bài gốc', 'games' => ['N1']])
        ->and($activity->fresh()->title)->toBe('Bài đã sửa');
});

test('bản chụp là bất biến: không sửa được payload', function () {
    $snapshot = ActivitySnapshot::factory()->create();

    expect(fn () => $snapshot->update(['payload' => ['hack' => true]]))->toThrow(LogicException::class);
});

test('mỗi (activity, version) chỉ có một bản chụp', function () {
    $activity = Activity::factory()->create();
    ActivitySnapshot::factory()->create(['activity_id' => $activity->id, 'version' => 1]);

    expect(fn () => ActivitySnapshot::factory()->create(['activity_id' => $activity->id, 'version' => 1]))
        ->toThrow(QueryException::class);

    expect(ActivitySnapshot::factory()->create(['activity_id' => $activity->id, 'version' => 2]))
        ->version->toBe(2);
});

test('khóa chống trùng idempotency_key: gửi lại cùng lượt chơi không tạo lượt thứ hai', function () {
    $assignment = Assignment::factory()->create();
    Attempt::factory()->create(['assignment_id' => $assignment->id, 'idempotency_key' => 'abc-123']);

    expect(fn () => Attempt::factory()->create(['assignment_id' => $assignment->id, 'idempotency_key' => 'abc-123']))
        ->toThrow(QueryException::class);
});

test('play_mode chỉ có parent_link (TV và realtime đã hoãn)', function () {
    $values = array_map(fn ($case) => $case->value, PlayMode::cases());

    expect($values)->toBe(['parent_link']);
});
