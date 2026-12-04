<?php

declare(strict_types=1);

use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\User;
use App\Support\Play\StyleChoice;
use Illuminate\Support\Str;

// P1.10: visual style. Máy chủ quyết định tập style bé được chọn và nhớ lựa chọn theo tên bé (students.preferred_style).

/**
 * @param  array<string, mixed>  $style  ghi đè visual_style / allowed_styles / kid_can_pick_style của bản chụp
 * @return array{assignment: Assignment, student: Student, other: Student}
 */
function styleSetup(array $style = [], array $assignmentState = []): array
{
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'Con vật quanh em',
        'games' => ['N1'],
        'words' => [['id' => 1, 'headword' => 'cat', 'meaning_vi' => 'con mèo'], ['id' => 2, 'headword' => 'dog', 'meaning_vi' => 'con chó']],
        ...['visual_style' => 'forest', 'allowed_styles' => ['mimi', 'forest'], 'kid_can_pick_style' => true],
        ...$style,
    ]]);
    $classroom = Classroom::factory()->create();

    return [
        'assignment' => Assignment::factory()->create([...$assignmentState, 'activity_snapshot_id' => $snapshot->id, 'classroom_id' => $classroom->id]),
        'student' => Student::factory()->create(['classroom_id' => $classroom->id]),
        'other' => Student::factory()->create(['classroom_id' => $classroom->id]),
    ];
}

function playProps(Assignment $assignment, ?Student $student = null): array
{
    $test = test();
    if ($student) {
        $test->withSession(['play.student.'.$assignment->id => $student->id]);
    }

    return $test->get("/play/{$assignment->token}")->assertOk()->viewData('props');
}

function putStyle(Assignment|string $assignment, array $body)
{
    $token = $assignment instanceof Assignment ? $assignment->token : $assignment;

    return test()->putJson("/play/{$token}/style", $body);
}

describe('gói chơi mang thông tin style', function () {
    test('cô bật 2 style và cho bé chọn: gói có tập style, style mặc định, và địa chỉ lưu (không có tên bé)', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup();

        $style = playProps($assignment, $student)['style'];

        expect($style)->toMatchArray(['default' => 'forest', 'current' => 'forest', 'allowed' => ['mimi', 'forest'], 'canChoose' => true])
            ->and($style['saveEndpoint'])->toBe("/play/{$assignment->token}/style")
            ->and(json_encode($style))->not->toContain($student->display_name);
    });

    test('bé đã chọn lần trước thì mở lại tự áp style đó', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup();
        $student->update(['preferred_style' => 'mimi']);

        expect(playProps($assignment, $student)['style']['current'])->toBe('mimi');
    });

    test('style bé nhớ không còn trong tập cô bật (cô đã tắt) thì dùng style mặc định', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup(['allowed_styles' => ['forest']]);
        $student->update(['preferred_style' => 'mimi']);

        $style = playProps($assignment, $student)['style'];

        expect($style['current'])->toBe('forest')
            ->and($style['allowed'])->toBe(['forest'])
            ->and($style['canChoose'])->toBeFalse(); // chỉ còn 1 style: ẩn chip
    });

    test('tắt "Cho bé tự chọn style": mọi bé chơi style mặc định, không có chip, dù bé từng nhớ style khác', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup(['kid_can_pick_style' => false]);
        $student->update(['preferred_style' => 'mimi']);

        $style = playProps($assignment, $student)['style'];

        expect($style)->toMatchArray(['current' => 'forest', 'allowed' => ['forest'], 'canChoose' => false]);
    });

    test('chưa chọn bé thì chọn style được nhưng không có chỗ lưu', function () {
        ['assignment' => $assignment] = styleSetup();

        expect(playProps($assignment)['style']['saveEndpoint'])->toBeNull();
    });

    test('bản chụp cũ không có style (hoặc style lạ chưa làm) rơi về Mimi, không báo lỗi', function () {
        $none = styleSetup(['visual_style' => null, 'allowed_styles' => null, 'kid_can_pick_style' => null]);
        $unknown = styleSetup(['visual_style' => 'ocean', 'allowed_styles' => ['ocean', 'space'], 'kid_can_pick_style' => true]);

        expect(playProps($none['assignment'], $none['student'])['style'])->toMatchArray(['default' => 'mimi', 'allowed' => ['mimi'], 'canChoose' => false])
            ->and(playProps($unknown['assignment'], $unknown['student'])['style'])->toMatchArray(['default' => 'mimi', 'allowed' => ['mimi'], 'canChoose' => false]);
    });

    test('StyleChoice: style mặc định luôn nằm trong tập, thứ tự theo enum', function () {
        expect(StyleChoice::forPayload(['visual_style' => 'forest', 'allowed_styles' => ['mimi'], 'kid_can_pick_style' => true]))
            ->toBe(['default' => 'forest', 'allowed' => ['mimi', 'forest'], 'canChoose' => true]);
    });
});

describe('PUT /play/{token}/style: nhớ style bé chọn', function () {
    test('lưu style hợp lệ vào bé (chỉ khóa style)', function () {
        ['assignment' => $assignment, 'student' => $student, 'other' => $other] = styleSetup();

        putStyle($assignment, ['student_id' => $student->id, 'style' => 'mimi'])->assertOk()->assertExactJson(['style' => 'mimi']);

        expect($student->fresh()->preferred_style)->toBe('mimi')
            ->and($other->fresh()->preferred_style)->toBeNull(); // bé khác trong lớp không bị đụng tới
    });

    test('không chọn được style cô chưa bật (kể cả style có thật nhưng ngoài tập, hoặc mã bậy)', function (string $style) {
        ['assignment' => $assignment, 'student' => $student] = styleSetup(['allowed_styles' => ['forest']]);
        $student->update(['preferred_style' => 'forest']);

        putStyle($assignment, ['student_id' => $student->id, 'style' => $style])->assertStatus(422);

        expect($student->fresh()->preferred_style)->toBe('forest');
    })->with(['mimi', 'ocean', '<script>', str_repeat('a', 31)]);

    test('cô tắt "Cho bé tự chọn style" thì không lưu được lựa chọn nào', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup(['kid_can_pick_style' => false]);

        putStyle($assignment, ['student_id' => $student->id, 'style' => 'forest'])->assertStatus(422);

        expect($student->fresh()->preferred_style)->toBeNull();
    });

    test('bé lớp khác hoặc đã lưu trữ bị từ chối; thiếu dữ liệu thì 422', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup();
        $outsider = Student::factory()->create();
        $archived = Student::factory()->create(['classroom_id' => $assignment->classroom_id, 'archived_at' => now()]);

        putStyle($assignment, ['student_id' => $outsider->id, 'style' => 'mimi'])->assertStatus(422);
        putStyle($assignment, ['student_id' => $archived->id, 'style' => 'mimi'])->assertStatus(422);
        putStyle($assignment, ['style' => 'mimi'])->assertStatus(422);
        putStyle($assignment, ['student_id' => $student->id])->assertStatus(422);

        expect($outsider->fresh()->preferred_style)->toBeNull()->and($archived->fresh()->preferred_style)->toBeNull();
    });

    test('token sai, hết hạn hoặc đã thu hồi cùng trả 404 và không ghi gì', function (string $state) {
        $setup = styleSetup([], $state === 'expired' ? ['expires_at' => now()->subMinute()] : ($state === 'revoked' ? ['revoked_at' => now()] : []));
        $token = $state === 'wrong' ? Str::random(48) : $setup['assignment']->token;

        putStyle($token, ['student_id' => $setup['student']->id, 'style' => 'mimi'])->assertNotFound();

        expect($setup['student']->fresh()->preferred_style)->toBeNull();
    })->with(['wrong', 'expired', 'revoked']);

    test('có giới hạn tốc độ như mọi route của màn chơi', function () {
        ['assignment' => $assignment, 'student' => $student] = styleSetup();

        $statuses = collect(range(1, 130))->map(fn () => putStyle($assignment, ['student_id' => $student->id, 'style' => 'mimi'])->status());

        expect($statuses->contains(429))->toBeTrue();
    });
});

describe('xem thử của cô (D6/D7)', function () {
    test('?style=<mã>: màn chơi mẫu hiện đúng style đó, không qua bước bé chọn', function () {
        $teacher = User::factory()->create();
        $activity = Activity::factory()->create(['owner_id' => $teacher->id]);

        $props = $this->actingAs($teacher)->get("/activities/{$activity->id}/preview/play?style=forest")->assertOk()->viewData('props');

        expect($props['mode'])->toBe('preview')
            ->and($props['style'])->toMatchArray(['default' => 'forest', 'current' => 'forest', 'allowed' => ['forest'], 'canChoose' => false, 'saveEndpoint' => null]);
    });

    test('không có ?style hoặc mã lạ: dùng cấu hình thật của bài; cô thấy cả bước chọn style như bé (không lưu gì)', function () {
        $teacher = User::factory()->create();
        $activity = Activity::factory()->create([
            'owner_id' => $teacher->id,
            'visual_style' => 'forest',
            'allowed_styles' => ['mimi', 'forest'],
            'kid_can_pick_style' => true,
        ]);

        foreach (['', '?style=ocean'] as $query) {
            $style = $this->actingAs($teacher)->get("/activities/{$activity->id}/preview/play{$query}")->assertOk()->viewData('props')['style'];

            expect($style)->toMatchArray(['default' => 'forest', 'allowed' => ['mimi', 'forest'], 'canChoose' => true, 'saveEndpoint' => null]);
        }
    });

    test('cô khác không xem thử được bài của cô này, kể cả có ?style', function () {
        $owner = User::factory()->create();
        $activity = Activity::factory()->create(['owner_id' => $owner->id]);

        $this->actingAs(User::factory()->create())->get("/activities/{$activity->id}/preview/play?style=forest")->assertNotFound();
    });
});
