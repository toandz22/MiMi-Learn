<?php

declare(strict_types=1);

use App\Actions\Play\BuildPlaySession;
use App\Enums\WordStatus;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\Word;
use App\Support\Play\AnswerProof;
use Illuminate\Support\Str;

// P1.07: ghi attempt từ máy bé. Chấm ở máy chủ, chống gửi trùng, gói gửi client không lộ đáp án.

/**
 * Bài giao có 4 từ thật (attempt_answers có khóa ngoại tới words), một lớp 2 bé.
 *
 * @return array{assignment: Assignment, student: Student, other: Student, words: list<Word>, key: string}
 */
function playSetup(array $assignmentState = []): array
{
    $words = Word::factory()->count(4)->create()->all();
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'Con vật quanh em',
        'games' => ['N1', 'L5'], // L5 chưa có khung chạy: phải bị bỏ qua
        'settings' => ['shuffle_questions' => false],
        'words' => array_map(fn (Word $w): array => [
            'id' => $w->id, 'headword' => $w->headword, 'ipa' => 'x', 'meaning_vi' => $w->meaning_vi, 'image_url' => '/img/'.$w->id.'.webp',
        ], $words),
    ]]);
    $classroom = Classroom::factory()->create();
    $assignment = Assignment::factory()->create([...$assignmentState, 'activity_snapshot_id' => $snapshot->id, 'classroom_id' => $classroom->id]);

    return [
        'assignment' => $assignment,
        'student' => Student::factory()->create(['classroom_id' => $classroom->id]),
        'other' => Student::factory()->create(['classroom_id' => $classroom->id]),
        'words' => $words,
        'key' => Str::random(24),
    ];
}

/** Một câu: bé chạm lần lượt các ô `$choices` (mã từ). */
function playAnswer(Word $word, array $choices): array
{
    return ['game' => 'N1', 'word_id' => $word->id, 'choices' => array_map(fn ($c) => $c instanceof Word ? $c->id : $c, $choices)];
}

function putAttempt(Assignment $assignment, string $key, array $body)
{
    return test()->putJson("/play/{$assignment->token}/attempts/{$key}", $body);
}

test('trang chơi mở bằng token, gói dữ liệu không chứa đáp án rõ', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $words] = playSetup();
    $this->withSession(['play.student.'.$assignment->id => $student->id]);

    $response = $this->get("/play/{$assignment->token}")->assertOk()
        ->assertHeader('Referrer-Policy', 'no-referrer')
        ->assertViewIs('play');

    $props = $response->viewData('props');
    expect($props['mode'])->toBe('play')
        ->and($props['student'])->toBe(['id' => $student->id, 'name' => $student->display_name])
        ->and($props['questions'])->toHaveCount(4) // chỉ N1; L5 chưa hỗ trợ
        ->and($props['voice'])->toBe(['accent' => 'en-GB', 'gender' => 'female', 'rate' => 'slow']);

    $json = json_encode($props);
    foreach ($props['questions'] as $question) {
        expect($question)->not->toHaveKeys(['answer', 'correct', 'correctId', 'isCorrect'])
            ->and($question['options'])->toHaveCount(4)
            // dấu băm khớp đúng một ô (ô đúng), nhưng không bằng id ô nào ở dạng rõ
            ->and(collect($question['options'])->filter(
                fn ($o) => hash('sha256', $question['salt'].':'.$o['id']) === $question['proof'],
            ))->toHaveCount(1);
    }
    // Tên bé không nằm trong URL của endpoint.
    expect($props['attemptEndpoint'])->not->toContain($student->display_name)
        ->and($json)->not->toContain($student->classroom->name ?? "\0");
});

test('token sai, hết hạn hoặc đã thu hồi cùng trả 404', function (string $state) {
    $setup = playSetup($state === 'expired' ? ['expires_at' => now()->subMinute()] : ($state === 'revoked' ? ['revoked_at' => now()] : []));
    $token = $state === 'wrong' ? Str::random(48) : $setup['assignment']->token;

    $this->get("/play/{$token}")->assertNotFound();
    $this->putJson("/play/{$token}/attempts/{$setup['key']}", [
        'student_id' => $setup['student']->id,
        'answers' => [playAnswer($setup['words'][0], [$setup['words'][0]])],
    ])->assertNotFound();
    expect(Attempt::query()->count())->toBe(0);
})->with(['wrong', 'expired', 'revoked']);

test('chấm ở máy chủ: lần chạm đầu quyết định đúng/sai, tries đếm số lần chạm', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();

    putAttempt($assignment, $key, [
        'student_id' => $student->id,
        'answers' => [
            playAnswer($w[0], [$w[0]]),                  // đúng ngay
            playAnswer($w[1], [$w[2], $w[3], $w[1]]),    // sai hai lần rồi đúng
        ],
    ])->assertOk()->assertJson(['finished' => false]);

    $attempt = Attempt::query()->where('idempotency_key', $key)->firstOrFail();
    expect($attempt->activity_snapshot_id)->toBe($assignment->activity_snapshot_id)
        ->and($attempt->student_id)->toBe($student->id);

    $a0 = $attempt->answers()->where('word_id', $w[0]->id)->firstOrFail();
    $a1 = $attempt->answers()->where('word_id', $w[1]->id)->firstOrFail();
    expect($a0->is_correct)->toBeTrue()->and($a0->tries)->toBe(1)
        ->and($a1->is_correct)->toBeFalse()->and($a1->tries)->toBe(3)
        ->and($a1->chosen)->toBe((string) $w[2]->id); // ô sai đầu tiên: để E5 hiện "Bé chọn: ..."
});

test('máy bé không thể tự báo "đúng": cờ is_correct gửi lên bị bỏ qua', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();

    putAttempt($assignment, $key, [
        'student_id' => $student->id,
        'answers' => [[...playAnswer($w[0], [$w[1]]), 'is_correct' => true, 'score' => 99]],
    ])->assertOk();

    expect(Attempt::query()->firstOrFail()->answers()->firstOrFail()->is_correct)->toBeFalse();
});

test('gửi lại cùng một trạng thái nhiều lần không tạo lượt hay dòng trùng', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    $body = ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]];

    putAttempt($assignment, $key, $body)->assertOk();
    putAttempt($assignment, $key, $body)->assertOk();
    // Trạng thái đầy đủ hơn (mất mạng rồi gửi bù): ghi đè dòng cũ, thêm dòng mới.
    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]]), playAnswer($w[1], [$w[1]])]])->assertOk();

    expect(Attempt::query()->count())->toBe(1)
        ->and(Attempt::query()->firstOrFail()->answers()->count())->toBe(2);
});

test('nộp bài phải đủ mọi câu; nộp xong thì tính điểm và khóa lại', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    $answers = [
        playAnswer($w[0], [$w[0]]),
        playAnswer($w[1], [$w[0], $w[1]]), // sai lần đầu
        playAnswer($w[2], [$w[2]]),
    ];

    putAttempt($assignment, $key, ['student_id' => $student->id, 'finished' => true, 'duration_sec' => 40, 'answers' => $answers])
        ->assertStatus(422); // thiếu từ thứ 4
    expect(Attempt::query()->where('idempotency_key', $key)->exists())->toBeFalse(); // không để lượt dở dang

    $answers[] = playAnswer($w[3], [$w[3]]);
    putAttempt($assignment, $key, ['student_id' => $student->id, 'finished' => true, 'duration_sec' => 40, 'answers' => $answers])
        ->assertOk()->assertJson(['finished' => true, 'score' => 3, 'total' => 4]);

    $attempt = Attempt::query()->firstOrFail();
    expect($attempt->finished_at)->not->toBeNull()->and($attempt->duration_sec)->toBe(40);

    // Gửi lại sau khi đã nộp (kể cả nội dung khác): kết quả không đổi.
    putAttempt($assignment, $key, ['student_id' => $student->id, 'finished' => true, 'answers' => [playAnswer($w[0], [$w[3]])]])
        ->assertOk()->assertJson(['score' => 3, 'total' => 4]);
    expect($attempt->fresh()->score)->toBe(3)
        ->and($attempt->answers()->where('word_id', $w[0]->id)->firstOrFail()->is_correct)->toBeTrue();
});

test('bé của lớp khác hoặc bé đã lưu trữ không ghi được', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    $stranger = Student::factory()->create();
    $body = fn (int $id) => ['student_id' => $id, 'answers' => [playAnswer($w[0], [$w[0]])]];

    putAttempt($assignment, $key, $body($stranger->id))->assertStatus(422);

    $student->update(['archived_at' => now()]);
    putAttempt($assignment, $key, $body($student->id))->assertStatus(422);
    expect(Attempt::query()->count())->toBe(0);
});

test('khóa lượt chơi đã dùng cho bé khác thì bị từ chối, không ghi đè', function () {
    ['assignment' => $assignment, 'student' => $student, 'other' => $other, 'words' => $w, 'key' => $key] = playSetup();

    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]])->assertOk();
    putAttempt($assignment, $key, ['student_id' => $other->id, 'answers' => [playAnswer($w[0], [$w[1]])]])->assertStatus(409);

    expect(Attempt::query()->count())->toBe(1)
        ->and(Attempt::query()->firstOrFail()->student_id)->toBe($student->id);
});

test('dữ liệu sai bị từ chối: từ không thuộc bài, trò chưa hỗ trợ, khóa quá ngắn', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    $extra = Word::factory()->create(); // có trong DB nhưng không nằm trong bản chụp

    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($extra, [$extra])]])->assertStatus(422);
    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$extra])]])->assertStatus(422);
    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [[...playAnswer($w[0], [$w[0]]), 'game' => 'L5']]])->assertStatus(422);
    $this->putJson("/play/{$assignment->token}/attempts/short", ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]])->assertNotFound();

    expect(Attempt::query()->count())->toBe(0);
});

test('lượt chơi trỏ vào bản chụp, sửa bài sau khi giao không đổi kết quả đã ghi', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]])->assertOk();

    expect(Attempt::query()->firstOrFail()->snapshot->is($assignment->snapshot))->toBeTrue();
});

test('giới hạn tốc độ: gửi dồn quá 120 lần mỗi phút thì bị chặn (429)', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    $body = ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]];

    for ($i = 0; $i < 120; $i++) {
        putAttempt($assignment, $key, $body);
    }

    putAttempt($assignment, $key, $body)->assertStatus(429);
});

test('xóa bé xóa luôn kết quả của bé (attempts, attempt_answers)', function () {
    ['assignment' => $assignment, 'student' => $student, 'words' => $w, 'key' => $key] = playSetup();
    putAttempt($assignment, $key, ['student_id' => $student->id, 'answers' => [playAnswer($w[0], [$w[0]])]])->assertOk();

    $student->delete();

    expect(Attempt::query()->count())->toBe(0)
        ->and(DB::table('attempt_answers')->count())->toBe(0);
});

test('BuildPlaySession: salt ổn định theo (token, câu) và proof khớp công thức sha256', function () {
    ['assignment' => $assignment] = playSetup();
    $build = fn () => app(BuildPlaySession::class)->handle($assignment->snapshot->payload, $assignment->token);

    $a = $build();
    $b = $build();
    $first = $a['questions'][0];

    expect($first['salt'])->toBe($b['questions'][0]['salt'])->toBe(AnswerProof::salt($assignment->token, $first['id']))
        ->and($first['proof'])->toBe(hash('sha256', $first['salt'].':'.$first['wordId']))
        // token khác thì salt khác (không dùng lại dấu băm giữa các link)
        ->and(AnswerProof::salt('token-khac', $first['id']))->not->toBe($first['salt']);
});

test('bài chỉ có 1 từ thì không dựng được câu N1 (cần ít nhất một hình đánh lạc hướng)', function () {
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'x', 'games' => ['N1'], 'words' => [['id' => 1, 'headword' => 'cat', 'meaning_vi' => 'mèo']],
    ]]);

    expect(app(BuildPlaySession::class)->handle($snapshot->payload, 'preview')['questions'])->toBe([]);
});

test('/dev/play chỉ mở ở local: tạo bài demo rồi chuyển tới /play/{token}; xem thử không có bé và không có endpoint', function () {
    $classroom = Classroom::factory()->create();
    Student::factory()->create(['classroom_id' => $classroom->id]);
    Word::factory()->count(8)->create(['status' => WordStatus::Approved]);

    $this->app->detectEnvironment(fn () => 'local');
    $redirect = $this->get('/dev/play');
    $redirect->assertRedirect();
    expect($redirect->headers->get('Location'))->toMatch('#/play/[A-Za-z0-9]{48}$#');

    $this->get($redirect->headers->get('Location'))->assertOk()->assertViewHas('props', fn (array $p) => $p['mode'] === 'play' && $p['student'] !== null && count($p['questions']) === 35); // 8 N2 + 8 N1 + 3 vòng M1 + 8 M6 + 8 L1

    $this->get('/dev/play?preview=1')->assertOk()->assertViewHas('props', fn (array $p) => $p['mode'] === 'preview' && $p['student'] === null && $p['attemptEndpoint'] === null);
});

test('/dev/play trả 404 ở môi trường khác local', function (string $environment) {
    $this->app->detectEnvironment(fn () => $environment);

    $this->get('/dev/play')->assertNotFound();
})->with(['testing', 'staging', 'production']);

test('trang chơi chỉ chứa bé đã chọn: không lộ tên bé khác, tên lớp hay đáp án rõ trong HTML', function () {
    ['assignment' => $assignment, 'student' => $student, 'other' => $other] = playSetup();
    $student->update(['display_name' => 'Bin']);
    $other->update(['display_name' => 'Nấm']);
    $assignment->classroom->update(['name' => 'Lớp Chồi Bí Mật']);
    $this->withSession(['play.student.'.$assignment->id => $student->id]);

    $html = $this->get("/play/{$assignment->token}")->assertOk()->getContent();

    expect($html)->toContain('id="play-data"')->toContain('Bin')
        ->and($html)->not->toContain('Nấm')
        ->and($html)->not->toContain('Chồi Bí Mật')
        ->and($html)->not->toContain('"correct"');
});
