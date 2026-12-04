<?php

declare(strict_types=1);

use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\Word;
use Illuminate\Support\Str;

// P1.12: F1 (danh sách bé, chọn tên), F9 (kết quả cho phụ huynh), nhớ bé, màn F2 đầy đủ.

/**
 * @return array{assignment: Assignment, students: list<Student>, words: list<Word>}
 */
function parentSetup(array $assignmentState = []): array
{
    $words = Word::factory()->count(4)->create()->all();
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'Con vật quanh em',
        'games' => ['N1'],
        'settings' => ['shuffle_questions' => false],
        'words' => array_map(fn (Word $w): array => [
            'id' => $w->id, 'headword' => $w->headword, 'ipa' => '/x/', 'meaning_vi' => $w->meaning_vi, 'image_url' => '/img/'.$w->id.'.webp',
        ], $words),
    ]]);
    $classroom = Classroom::factory()->create(['name' => 'Lớp Chồi Một']);
    $assignment = Assignment::factory()->create([
        'show_results_to_parent' => true,
        ...$assignmentState,
        'activity_snapshot_id' => $snapshot->id,
        'classroom_id' => $classroom->id,
    ]);

    return [
        'assignment' => $assignment,
        'students' => [
            Student::factory()->create(['classroom_id' => $classroom->id, 'display_name' => 'Bơ']),
            Student::factory()->create(['classroom_id' => $classroom->id, 'display_name' => 'An']),
        ],
        'words' => $words,
    ];
}

/** Bé chơi hết N1: chạm đúng ngay lần đầu các từ trong `$correctFirst`, các từ còn lại chạm sai trước rồi mới đúng. */
function playThrough(Assignment $assignment, Student $student, array $words, array $correctFirst, string $key, int $seconds = 220): void
{
    $answers = [];
    foreach ($words as $i => $word) {
        $wrong = $words[($i + 1) % count($words)];
        $answers[] = ['game' => 'N1', 'word_id' => $word->id, 'choices' => in_array($i, $correctFirst, true) ? [$word->id] : [$wrong->id, $word->id]];
    }

    test()->putJson("/play/{$assignment->token}/attempts/{$key}", [
        'student_id' => $student->id, 'finished' => true, 'duration_sec' => $seconds, 'answers' => $answers,
    ])->assertOk();
}

describe('F1: danh sách bé và chọn tên', function () {
    test('gói chơi không chứa tên lớp hay tên bé nào (HTML bị Zalo đọc); chỉ có địa chỉ lấy danh sách', function () {
        ['assignment' => $assignment] = parentSetup();

        $response = $this->get("/play/{$assignment->token}")->assertOk();
        $props = $response->viewData('props');

        expect($props['student'])->toBeNull()
            ->and($props['rosterEndpoint'])->toBe("/play/{$assignment->token}/roster")
            ->and($props['studentEndpoint'])->toBe("/play/{$assignment->token}/student")
            ->and($response->getContent())->not->toContain('Chồi Một')->not->toContain('Bơ')->not->toContain('"An"');
    });

    test('danh sách chỉ có id và tên gọi, xếp theo tên, bỏ bé đã lưu trữ, kèm tên lớp, không lưu cache', function () {
        ['assignment' => $assignment, 'students' => [$bo, $an]] = parentSetup();
        Student::factory()->create(['classroom_id' => $assignment->classroom_id, 'display_name' => 'Đã nghỉ', 'archived_at' => now()]);
        Student::factory()->create(['display_name' => 'Bé lớp khác']);

        $response = $this->getJson("/play/{$assignment->token}/roster")->assertOk()->assertHeader('Cache-Control', 'no-store, private');

        expect($response->json())->toBe([
            'classroomName' => 'Lớp Chồi Một',
            'students' => [['id' => $an->id, 'name' => 'An'], ['id' => $bo->id, 'name' => 'Bơ']],
        ]);
    });

    test('danh sách và chọn tên với link sai, hết hạn hay thu hồi cùng trả 404', function (string $state) {
        ['assignment' => $assignment, 'students' => [$bo]] = parentSetup(match ($state) {
            'expired' => ['expires_at' => now()->subMinute()],
            'revoked' => ['revoked_at' => now()],
            default => [],
        });
        $token = $state === 'wrong' ? Str::random(48) : $assignment->token;

        $this->getJson("/play/{$token}/roster")->assertNotFound();
        $this->postJson("/play/{$token}/student", ['student_id' => $bo->id])->assertNotFound();
    })->with(['wrong', 'expired', 'revoked']);

    test('chọn tên bé: nhớ trong phiên, trang tải lại đúng bé, trả style bé đã nhớ', function () {
        ['assignment' => $assignment, 'students' => [$bo]] = parentSetup();
        $bo->update(['preferred_style' => 'forest']);

        $this->postJson("/play/{$assignment->token}/student", ['student_id' => $bo->id])
            ->assertOk()
            ->assertJsonPath('student', ['id' => $bo->id, 'name' => 'Bơ'])
            ->assertJsonPath('style.saveEndpoint', "/play/{$assignment->token}/style");

        expect($this->get("/play/{$assignment->token}")->viewData('props')['student'])->toBe(['id' => $bo->id, 'name' => 'Bơ']);
    });

    test('chỉ chọn được bé còn trong lớp được giao: bé lớp khác, bé đã lưu trữ, id bậy bị từ chối', function () {
        ['assignment' => $assignment] = parentSetup();
        $stranger = Student::factory()->create();
        $archived = Student::factory()->create(['classroom_id' => $assignment->classroom_id, 'archived_at' => now()]);

        foreach ([$stranger->id, $archived->id, 999999] as $id) {
            $this->postJson("/play/{$assignment->token}/student", ['student_id' => $id])->assertStatus(422);
        }
        $this->postJson("/play/{$assignment->token}/student", ['student_id' => 'Bơ'])->assertStatus(422);
        $this->postJson("/play/{$assignment->token}/student", [])->assertStatus(422);

        expect($this->get("/play/{$assignment->token}")->viewData('props')['student'])->toBeNull();
    });

    test('gói chơi mang cờ cổng phụ huynh, hạn làm bài và địa chỉ lấy kết quả (không có khóa lượt chơi nào)', function () {
        ['assignment' => $assignment] = parentSetup(['due_at' => '2026-12-10 16:59:59', 'show_results_to_parent' => true]);

        $props = $this->get("/play/{$assignment->token}")->viewData('props');

        expect($props['dueOn'])->toBe('10/12/2026')
            ->and($props['parent'])->toBe(['enabled' => true, 'resultsEndpoint' => "/play/{$assignment->token}/results/__KEY__"]);
    });

    test('đường chọn tên bé miễn CSRF (máy bé không có token CSRF) nhưng không tạo dữ liệu nào ngoài phiên', function () {
        ['assignment' => $assignment, 'students' => [$bo]] = parentSetup();

        $this->withMiddleware()->postJson("/play/{$assignment->token}/student", ['student_id' => $bo->id])->assertOk();

        expect(Attempt::query()->count())->toBe(0);
    });
});

describe('F9: kết quả cho phụ huynh', function () {
    test('có điểm, thời gian và từ cần ôn (tính theo lần chạm đầu), kèm hình, phiên âm, nghĩa', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        $key = Str::random(24);
        playThrough($assignment, $bo, $words, [0, 1, 2], $key); // từ thứ 4 sai lần đầu

        $this->getJson("/play/{$assignment->token}/results/{$key}")
            ->assertOk()
            ->assertHeader('Cache-Control', 'no-store, private')
            ->assertExactJson([
                'score' => 3,
                'total' => 4,
                'durationSec' => 220,
                'review' => [[
                    'wordId' => $words[3]->id,
                    'headword' => $words[3]->headword,
                    'ipa' => '/x/',
                    'meaningVi' => $words[3]->meaning_vi,
                    'imageUrl' => '/img/'.$words[3]->id.'.webp',
                ]],
            ]);
    });

    test('đúng hết thì không có từ cần ôn', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        $key = Str::random(24);
        playThrough($assignment, $bo, $words, [0, 1, 2, 3], $key);

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertOk()->assertJsonPath('score', 4)->assertJsonPath('review', []);
    });

    test('lượt chưa nộp hoặc chưa có thì trả 202 "đang chờ" để máy phụ huynh thử lại', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        $key = Str::random(24);

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertStatus(202)->assertExactJson(['pending' => true]);

        $this->putJson("/play/{$assignment->token}/attempts/{$key}", [
            'student_id' => $bo->id, 'answers' => [['game' => 'N1', 'word_id' => $words[0]->id, 'choices' => [$words[0]->id]]],
        ])->assertOk();

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertStatus(202);
    });

    test('cô tắt "Cho phụ huynh xem kết quả" thì không có kết quả nào (404), dù có khóa đúng', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup(['show_results_to_parent' => false]);
        $key = Str::random(24);
        playThrough($assignment, $bo, $words, [0, 1, 2, 3], $key);

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertNotFound();
        expect($this->get("/play/{$assignment->token}")->viewData('props')['parent']['enabled'])->toBeFalse();
    });

    test('kết quả chỉ xem được bằng khóa lượt chơi của chính nó: khóa của link khác hoặc khóa đoán bừa không lộ gì', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        ['assignment' => $other] = parentSetup();
        $key = Str::random(24);
        playThrough($assignment, $bo, $words, [0, 1, 2, 3], $key);

        // Cùng khóa nhưng qua link của bài khác: như chưa có kết quả.
        $this->getJson("/play/{$other->token}/results/{$key}")->assertStatus(202);
        // Khóa sai khuôn dạng (quá ngắn, ký tự lạ): không khớp route.
        $this->getJson("/play/{$assignment->token}/results/short")->assertNotFound();
        $this->getJson("/play/{$assignment->token}/results/".str_repeat('a', 65))->assertNotFound();
    });

    test('link hết hạn hoặc thu hồi thì không xem được kết quả', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        $key = Str::random(24);
        playThrough($assignment, $bo, $words, [0, 1, 2, 3], $key);
        $assignment->update(['revoked_at' => now()]);

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertNotFound();
    });

    test('bài chỉ có trò không chấm điểm (N2) nộp được với 0/0 và không có từ cần ôn', function () {
        ['assignment' => $assignment, 'students' => [$bo], 'words' => $words] = parentSetup();
        $snapshot = ActivitySnapshot::factory()->create(['payload' => [...$assignment->snapshot->payload, 'games' => ['N2']]]);
        $assignment->update(['activity_snapshot_id' => $snapshot->id]);
        $key = Str::random(24);

        $this->putJson("/play/{$assignment->token}/attempts/{$key}", [
            'student_id' => $bo->id, 'finished' => true, 'duration_sec' => 30,
            'answers' => [['game' => 'N2', 'word_id' => $words[0]->id, 'choices' => [$words[0]->id]]],
        ])->assertOk();

        $this->getJson("/play/{$assignment->token}/results/{$key}")->assertOk()->assertJsonPath('total', 0)->assertJsonPath('review', []);
    });
});

describe('F2: link hết hạn có Mimi ngủ', function () {
    test('trang báo lỗi có Mimi ngủ, hướng dẫn, chú thích; không script, không link ngoài, không token', function () {
        $token = Str::random(48);

        $html = $this->get("/play/{$token}")->assertNotFound()->getContent();

        expect($html)->toContain('Link này đã hết hạn')
            ->toContain('Cô giáo cần gửi lại link mới vào nhóm Zalo')
            ->toContain('Thử mở lại')
            ->toContain('<svg')
            ->toContain('class="m-z"')
            ->not->toContain('<script')
            ->not->toContain('http://')
            ->not->toContain('https://www')
            ->not->toContain($token);
    });
});
