<?php

declare(strict_types=1);

use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\User;
use App\Models\Word;
use App\Support\Play\QuestionCatalog;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

// P1.13: kết quả cho cô. E4 (cả lớp), E5 (từng bé), CSV, tin nhắc Zalo, chống trùng lượt, policy.
// Lượt chơi được ghi bằng ĐÚNG endpoint của bé (PUT /play/{token}/attempts/{key}) để số liệu đi qua đường chấm thật.

/**
 * Bài 4 từ, 2 trò (N1, M6) = 8 câu chấm điểm; lớp 4 bé của cô.
 *
 * @return array{teacher: User, classroom: Classroom, assignment: Assignment, words: list<Word>, kids: list<Student>}
 */
function resultsSetup(array $assignmentState = []): array
{
    $teacher = User::factory()->create();
    $words = Word::factory()->count(4)->create(['headword' => '', 'meaning_vi' => ''])->all();
    foreach ($words as $i => $word) {
        $word->update(['headword' => ['cat', 'dog', 'fish', 'bird'][$i], 'meaning_vi' => ['con mèo', 'con chó', 'con cá', 'con chim'][$i]]);
    }
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'Con vật quanh em',
        'games' => ['N1', 'M6'],
        'settings' => ['shuffle_questions' => false],
        'words' => array_map(fn (Word $w): array => [
            'id' => $w->id, 'headword' => $w->headword, 'ipa' => 'x', 'meaning_vi' => $w->meaning_vi, 'image_url' => null,
        ], $words),
    ]]);
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->id, 'name' => 'Lớp 5–7 tuổi A']);
    $assignment = Assignment::factory()->create([
        'allow_replay' => false,
        ...$assignmentState,
        'activity_snapshot_id' => $snapshot->id,
        'classroom_id' => $classroom->id,
    ]);

    return [
        'teacher' => $teacher,
        'classroom' => $classroom,
        'assignment' => $assignment,
        'words' => $words,
        'kids' => Student::factory()->count(4)->sequence(
            ['display_name' => 'Bảo An'], ['display_name' => 'Minh Khoa'], ['display_name' => 'Gia Hân'], ['display_name' => 'Tuệ Lâm'],
        )->create(['classroom_id' => $classroom->id])->all(),
    ];
}

/**
 * Bé chơi và nộp một lượt qua endpoint thật. `$wrong` = các câu cố tình trả lời sai, dạng "N1:0" (trò:số thứ tự từ).
 *
 * @param  list<string>  $wrong
 */
function resultsPlay(array $setup, Student $kid, array $wrong = [], int $duration = 200, ?string $key = null, bool $finish = true): string
{
    $key ??= Str::random(24);
    $payload = $setup['assignment']->snapshot->payload;
    $answers = [];
    foreach (['N1', 'M6'] as $game) {
        foreach ($setup['words'] as $i => $word) {
            $correct = QuestionCatalog::correctChoice($payload, $game, $word->id);
            $isWrong = in_array("{$game}:{$i}", $wrong, true);
            $choice = $game === 'M6'
                ? ($isWrong ? 1 - $correct : $correct)
                : ($isWrong ? $setup['words'][($i + 1) % 4]->id : $word->id);
            $answers[] = ['game' => $game, 'word_id' => $word->id, 'choices' => [$choice]];
        }
    }
    if (! $finish) {
        $answers = array_slice($answers, 0, 1);
    }

    test()->putJson("/play/{$setup['assignment']->token}/attempts/{$key}", [
        'student_id' => $kid->id,
        'duration_sec' => $duration,
        'finished' => $finish,
        'answers' => $answers,
    ])->assertOk();

    return $key;
}

/** Props Inertia của một phản hồi trang (đọc thẳng, để kiểm cả chuỗi dài). */
function resultsProps($response): array
{
    $props = null;
    $response->assertInertia(function (Assert $page) use (&$props): void {
        $props = $page->toArray()['props'];
    });

    return $props;
}

function resultsUrl(Assignment $assignment, string $suffix = ''): string
{
    return "/assignments/{$assignment->id}/results{$suffix}";
}

describe('E4: kết quả cả lớp', function () {
    test('số liệu tổng hợp đúng: lượt làm, bé hoàn thành, điểm và thời gian trung bình, tỷ lệ đúng theo từ, trạng thái từng bé', function () {
        $s = resultsSetup();
        [$an, $khoa, $han] = $s['kids'];
        resultsPlay($s, $an, [], 180);                       // 8/8
        resultsPlay($s, $khoa, ['N1:0', 'M6:0'], 240);       // 6/8: sai "cat" ở cả hai trò
        resultsPlay($s, $han, [], 0, null, false);           // Gia Hân đang làm (chưa nộp)
        // Bé đã lưu trữ có lượt nộp: không tính.
        $gone = Student::factory()->create(['classroom_id' => $s['classroom']->id]);
        resultsPlay($s, $gone, ['N1:1']);
        $gone->update(['archived_at' => now()]);

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments/results')
                ->where('assignment.title', 'Con vật quanh em')
                ->where('assignment.classroom', 'Lớp 5–7 tuổi A')
                ->where('stats.attempts', 2)
                ->where('stats.completed', 2)
                ->where('stats.students', 4)
                ->where('stats.avgScorePercent', 88) // (100 + 75) / 2 = 87,5
                ->where('stats.avgDurationSec', 210)
                // cat: 2 đúng / 4 câu = 50% (đỏ); các từ khác 100%. Cao → thấp, cùng điểm thì theo chữ cái.
                ->where('words.0.headword', 'bird')->where('words.0.percent', 100)->where('words.0.low', false)
                ->where('words.3.headword', 'cat')->where('words.3.percent', 50)->where('words.3.low', true)
                ->where('students.0.name', 'Bảo An')->where('students.0.status', 'submitted')->where('students.0.score', 8)->where('students.0.total', 8)->where('students.0.durationSec', 180)
                ->where('students.1.status', 'submitted')->where('students.1.score', 6)
                ->where('students.2.status', 'playing')->where('students.2.score', null)
                ->where('students.3.name', 'Tuệ Lâm')->where('students.3.status', 'not_started')->where('students.3.attemptsCount', 0));
    });

    test('bài chưa ai nộp: số liệu rỗng, không lỗi chia cho 0; bé chưa mở hiển thị "chưa chơi"', function () {
        $s = resultsSetup();

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.attempts', 0)->where('stats.completed', 0)->where('stats.avgScorePercent', null)->where('stats.avgDurationSec', null)
                ->where('words', [])
                ->has('students', 4)
                ->where('students.0.status', 'not_started'));
    });

    test('chống trùng lượt: nộp hai lần cùng khóa chỉ tính một lượt, lần gửi sau không đổi kết quả', function () {
        $s = resultsSetup();
        $key = resultsPlay($s, $s['kids'][0], ['N1:2'], 150);
        resultsPlay($s, $s['kids'][0], [], 999, $key); // gửi lại cùng khóa với nội dung khác: bị bỏ qua

        expect(Attempt::query()->count())->toBe(1);
        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.attempts', 1)->where('stats.completed', 1)
                ->where('students.0.score', 7)->where('students.0.durationSec', 150)->where('students.0.attemptsCount', 1));
    });

    test('cô KHÔNG cho chơi lại: phụ huynh vẫn chọn lại bé với khóa mới thì chỉ lượt nộp đầu tiên được tính', function () {
        $s = resultsSetup(['allow_replay' => false]);
        resultsPlay($s, $s['kids'][0], ['N1:0'], 100);
        resultsPlay($s, $s['kids'][0], [], 50);

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.attempts', 1)->where('students.0.score', 7)->where('students.0.attemptsCount', 1));
        expect(Attempt::query()->count())->toBe(2); // dữ liệu thô vẫn giữ cả hai, chỉ không tính khi tổng hợp
    });

    test('cô cho chơi lại: tính mọi lượt, dòng của bé là lượt mới nhất, hiện số lượt', function () {
        $s = resultsSetup(['allow_replay' => true]);
        resultsPlay($s, $s['kids'][0], ['N1:0'], 100);
        $this->travel(1)->minutes();
        resultsPlay($s, $s['kids'][0], [], 50);

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.attempts', 2)->where('stats.completed', 1)
                ->where('stats.avgScorePercent', 94) // (88 + 100) / 2 = 93,75
                ->where('students.0.score', 8)->where('students.0.attemptsCount', 2));
    });

    test('ngoài tin nhắc Zalo (có link, như E2), trang không chứa token hay khóa lượt chơi', function () {
        $s = resultsSetup();
        foreach ($s['kids'] as $kid) {
            resultsPlay($s, $kid); // mọi bé đã chơi: không có tin nhắc, nên không có link nào trong props
        }

        $json = json_encode(resultsProps($this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))));
        expect($json)->not->toContain($s['assignment']->token)->and($json)->not->toContain('idempotency');
    });
});

describe('E5: kết quả từng bé', function () {
    test('liệt kê từng câu theo thứ tự bài: bé chọn gì, đúng hay sai, đáp án đúng (chỉ cô thấy)', function () {
        $s = resultsSetup();
        $payload = $s['assignment']->snapshot->payload;
        $fishM6Correct = QuestionCatalog::correctChoice($payload, 'M6', $s['words'][2]->id) === QuestionCatalog::M6_TRUE;
        resultsPlay($s, $s['kids'][0], ['N1:2', 'M6:2'], 220); // sai "fish" ở N1 (bé chạm "bird") và ở M6

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment'], '/'.$s['kids'][0]->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments/results-student')
                ->where('student.name', 'Bảo An')
                ->where('current.number', 1)->where('current.score', 6)->where('current.total', 8)->where('current.durationSec', 220)
                ->where('current.playMode', 'parent_link')
                ->has('current.answers', 8)
                // Thứ tự: N1 trước (cat, dog, fish, bird), rồi M6.
                ->where('current.answers.0.game', 'N1')->where('current.answers.0.headword', 'cat')->where('current.answers.0.correct', true)->where('current.answers.0.chosen', 'cat')
                ->where('current.answers.2.headword', 'fish')->where('current.answers.2.correct', false)
                ->where('current.answers.2.chosen', 'bird')->where('current.answers.2.correctAnswer', 'fish')
                ->where('current.answers.6.game', 'M6')->where('current.answers.6.headword', 'fish')->where('current.answers.6.correct', false)
                ->where('current.answers.6.chosen', $fishM6Correct ? 'Sai' : 'Đúng')
                ->where('current.answers.6.correctAnswer', $fishM6Correct ? 'Đúng' : 'Sai'));
    });

    test('bé chơi lại: chọn lượt bằng ?attempt=, mặc định là lượt mới nhất; lượt của bé khác thì 404', function () {
        $s = resultsSetup(['allow_replay' => true]);
        resultsPlay($s, $s['kids'][0], ['N1:0'], 100);
        $this->travel(1)->minutes();
        resultsPlay($s, $s['kids'][0], [], 90);
        resultsPlay($s, $s['kids'][1], [], 80);
        [$first, $second] = Attempt::query()->where('student_id', $s['kids'][0]->id)->orderBy('id')->pluck('id')->all();
        $otherKidAttempt = Attempt::query()->where('student_id', $s['kids'][1]->id)->value('id');
        $url = resultsUrl($s['assignment'], '/'.$s['kids'][0]->id);

        $this->actingAs($s['teacher'])->get($url)->assertInertia(fn (Assert $page) => $page
            ->where('current.id', $second)->where('current.number', 2)->where('current.score', 8)->has('attempts', 2));
        $this->get($url.'?attempt='.$first)->assertInertia(fn (Assert $page) => $page
            ->where('current.id', $first)->where('current.number', 1)->where('current.score', 7)
            ->where('attempts.0.score', 7)->where('attempts.1.score', 8));
        $this->get($url.'?attempt='.$otherKidAttempt)->assertNotFound();
    });

    test('404 khi bé chưa nộp lượt nào, bé lớp khác, bé đã lưu trữ', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0], [], 100, null, false); // đang làm, chưa nộp
        $outsider = Student::factory()->create();
        $gone = Student::factory()->create(['classroom_id' => $s['classroom']->id]);
        resultsPlay($s, $gone);
        $gone->update(['archived_at' => now()]);

        $this->actingAs($s['teacher']);
        $this->get(resultsUrl($s['assignment'], '/'.$s['kids'][0]->id))->assertNotFound();
        $this->get(resultsUrl($s['assignment'], '/'.$s['kids'][3]->id))->assertNotFound();
        $this->get(resultsUrl($s['assignment'], '/'.$outsider->id))->assertNotFound();
        $this->get(resultsUrl($s['assignment'], '/'.$gone->id))->assertNotFound();
    });

    test('từ đã ẩn khỏi bản chụp không làm hỏng trang', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0]);
        AttemptAnswer::query()->firstOrFail()->update(['word_id' => null]);

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment'], '/'.$s['kids'][0]->id))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('current.answers', 7));
    });
});

describe('policy', function () {
    test('cô khác nhận 404 ở E4, E5 và CSV; khách vào thì về trang đăng nhập', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0]);
        $other = User::factory()->create();

        foreach (['', '/'.$s['kids'][0]->id, '/export'] as $suffix) {
            $this->get(resultsUrl($s['assignment'], $suffix))->assertRedirect('/login');
            $this->actingAs($other)->get(resultsUrl($s['assignment'], $suffix))->assertNotFound();
            auth()->logout();
        }
    });

    test('bài đã hết hạn hoặc thu hồi vẫn xem được kết quả (kết quả bé đã làm vẫn được giữ)', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0]);
        $s['assignment']->forceFill(['revoked_at' => now()])->save();

        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('assignment.status', 'revoked')->where('stats.attempts', 1));
    });
});

describe('Tải kết quả (CSV)', function () {
    test('mỗi bé một dòng, có BOM UTF-8, chỉ tên gọi và số liệu bài (không id, token, link)', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0], ['N1:0', 'M6:0'], 220); // 6/8
        resultsPlay($s, $s['kids'][2], [], 0, null, false);

        $response = $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment'], '/export'))->assertOk();
        $body = $response->streamedContent();
        expect($response->headers->get('Content-Type'))->toContain('text/csv')
            ->and($response->headers->get('Content-Disposition'))->toContain('ket-qua-bai-'.$s['assignment']->id.'.csv')
            ->and($response->headers->get('Cache-Control'))->toContain('no-store')
            ->and(str_starts_with($body, "\u{FEFF}"))->toBeTrue();

        $lines = array_map('str_getcsv', array_values(array_filter(explode("\n", str_replace("\r", '', substr($body, 3))))));
        expect($lines)->toHaveCount(5)
            ->and($lines[0])->toBe(['Bé', 'Trạng thái', 'Số lượt làm', 'Điểm', 'Tổng số câu', 'Tỷ lệ đúng (%)', 'Thời gian (phút:giây)'])
            ->and($lines[1])->toBe(['Bảo An', 'Đã nộp', '1', '6', '8', '75', '3:40'])
            ->and($lines[2])->toBe(['Minh Khoa', 'Chưa chơi', '0', '', '', '', ''])
            ->and($lines[3])->toBe(['Gia Hân', 'Đang làm', '0', '', '', '', '']);
        expect($body)->not->toContain($s['assignment']->token);
    });

    test('tên bắt đầu bằng = + - @ được chặn để Excel không chạy như công thức', function () {
        $s = resultsSetup();
        $s['kids'][0]->update(['display_name' => '=HYPERLINK("http://x")']);

        $body = $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment'], '/export'))->streamedContent();

        expect($body)->toContain("\"'=HYPERLINK(\"\"http://x\"\")\"");
    });
});

describe('Nhắc nhóm Zalo', function () {
    test('tin nhắc có tên bài, các bé chưa chơi xong, hạn và link; bé đã nộp không có trong tin', function () {
        $s = resultsSetup();
        resultsPlay($s, $s['kids'][0]);
        resultsPlay($s, $s['kids'][2], [], 0, null, false); // đang làm: vẫn là chưa xong

        $message = resultsProps($this->actingAs($s['teacher'])->get(resultsUrl($s['assignment'])))['zaloReminder'];

        expect($message)->toContain('Con vật quanh em')
            ->toContain('Minh Khoa, Gia Hân, Tuệ Lâm')
            ->not->toContain('Bảo An')
            ->toContain($s['assignment']->due_at->timezone('Asia/Ho_Chi_Minh')->format('d/m/Y'))
            ->toContain("/play/{$s['assignment']->token}");
    });

    test('không có tin nhắc khi mọi bé đã chơi, hoặc khi link đã thu hồi/hết hạn', function () {
        $s = resultsSetup();
        foreach ($s['kids'] as $kid) {
            resultsPlay($s, $kid);
        }
        $this->actingAs($s['teacher'])->get(resultsUrl($s['assignment']))->assertInertia(fn (Assert $page) => $page->where('zaloReminder', null));

        $t = resultsSetup(['revoked_at' => now()]);
        $this->actingAs($t['teacher'])->get(resultsUrl($t['assignment']))->assertInertia(fn (Assert $page) => $page->where('zaloReminder', null));

        $u = resultsSetup(['expires_at' => now()->subMinute()]);
        $this->actingAs($u['teacher'])->get(resultsUrl($u['assignment']))->assertInertia(fn (Assert $page) => $page->where('zaloReminder', null));
    });
});

describe('B1: từ hay nhầm lấy từ dữ liệu thật', function () {
    test('chỉ tính lượt đã nộp của bé còn trong lớp; từ sai nhiều nhất đứng đầu', function () {
        $s = resultsSetup(['allow_replay' => true]);
        resultsPlay($s, $s['kids'][0], ['N1:1', 'M6:1']); // dog sai 2 câu
        resultsPlay($s, $s['kids'][1], ['N1:1']);         // dog sai thêm 1 câu; nay là 3
        resultsPlay($s, $s['kids'][1], ['N1:3'], 100);    // bird sai 1 câu
        resultsPlay($s, $s['kids'][2], ['N1:0', 'M6:0', 'N1:3'], 0, null, true); // cat 2, bird thêm 1
        resultsPlay($s, $s['kids'][3], ['N1:2'], 100, null, false); // chưa nộp: chỉ có câu đầu, không tính
        $gone = Student::factory()->create(['classroom_id' => $s['classroom']->id]);
        resultsPlay($s, $gone, ['N1:2', 'M6:2']);         // bé lưu trữ (sau khi chơi): không tính
        $gone->update(['archived_at' => now()]);

        $this->actingAs($s['teacher'])->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page->where('confused_words', ['dog', 'bird', 'cat']));
    });
});
