<?php

declare(strict_types=1);

use App\Actions\Play\BuildPlaySession;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\Word;
use App\Support\Play\AnswerProof;
use App\Support\Play\QuestionCatalog;
use Illuminate\Support\Str;

// P1.09: năm trò đầu (N1, N2, M1, M6, L1). Dựng gói không lộ đáp án rõ, chấm lại ở máy chủ cho từng trò.

/**
 * @param  list<string>  $games
 * @return array{assignment: Assignment, student: Student, words: list<Word>, key: string, payload: array<string, mixed>}
 */
function fiveSetup(array $games, int $wordCount = 8): array
{
    $words = Word::factory()->count($wordCount)->create()->all();
    $payload = [
        'title' => 'Con vật quanh em',
        'games' => $games,
        'settings' => ['shuffle_questions' => false],
        'words' => array_map(fn (Word $w, int $i): array => [
            'id' => $w->id, 'headword' => $w->headword, 'ipa' => '/x/', 'meaning_vi' => 'nghĩa '.$i.' '.$w->id, 'image_url' => '/img/'.$w->id.'.webp',
        ], $words, array_keys($words)),
    ];
    $snapshot = ActivitySnapshot::factory()->create(['payload' => $payload]);
    $classroom = Classroom::factory()->create();

    return [
        'assignment' => Assignment::factory()->create(['activity_snapshot_id' => $snapshot->id, 'classroom_id' => $classroom->id]),
        'student' => Student::factory()->create(['classroom_id' => $classroom->id]),
        'words' => $words,
        'key' => Str::random(24),
        'payload' => $payload,
    ];
}

function fiveBuild(array $setup): array
{
    return app(BuildPlaySession::class)->handle($setup['payload'], $setup['assignment']->token);
}

function fivePut(array $setup, array $answers, bool $finished = false)
{
    return test()->putJson("/play/{$setup['assignment']->token}/attempts/{$setup['key']}", [
        'student_id' => $setup['student']->id, 'finished' => $finished, 'answers' => $answers,
    ]);
}

test('gói dữ liệu: mỗi trò đúng hình dạng và không có đáp án đúng dạng rõ', function () {
    $setup = fiveSetup(['N2', 'N1', 'M1', 'M6', 'L1']);
    $questions = collect(fiveBuild($setup)['questions'])->groupBy('game');

    // 8 từ: N2/N1/M6/L1 mỗi từ một câu; M1 chia 3+3+2 → 3 vòng.
    expect($questions['N2'])->toHaveCount(8)->and($questions['N1'])->toHaveCount(8)
        ->and($questions['M6'])->toHaveCount(8)->and($questions['L1'])->toHaveCount(8)->and($questions['M1'])->toHaveCount(3);
    // Thứ tự bài: lần lượt từng trò.
    expect(collect(fiveBuild($setup)['questions'])->pluck('game')->unique()->values()->all())->toBe(['N2', 'N1', 'M1', 'M6', 'L1']);

    foreach ($questions['L1'] as $q) {
        expect($q['options'])->toHaveCount(4)->and(collect($q['options'])->pluck('imageUrl')->filter()->all())->toBe([])
            // 4 đáp án chữ khác nhau, đúng một ô khớp dấu băm
            ->and(collect($q['options'])->pluck('label')->unique())->toHaveCount(4)
            ->and(collect($q['options'])->filter(fn ($o) => hash('sha256', $q['salt'].':'.$o['id']) === $q['proof']))->toHaveCount(1);
    }

    foreach ($questions['M1'] as $q) {
        expect($q['pairs'])->not->toBeEmpty()->and($q['options'])->toHaveCount(count($q['pairs']));
        foreach ($q['pairs'] as $pair) {
            // dấu băm riêng từng cặp: khớp đúng một hình
            expect(collect($q['options'])->filter(fn ($o) => hash('sha256', $q['salt'].':'.$pair['wordId'].':'.$o['id']) === $pair['proof']))->toHaveCount(1);
        }
        expect(array_column($q['options'], 'id'))->not->toBe(array_column($q['pairs'], 'wordId')); // hình không cùng thứ tự với từ
    }

    foreach ($questions['M6'] as $q) {
        expect($q['options'])->toBe([])->and($q['imageUrl'])->not->toBeNull()
            ->and([hash('sha256', $q['salt'].':1'), hash('sha256', $q['salt'].':0')])->toContain($q['proof']);
    }

    expect($questions['N2']->first()['imageUrl'])->not->toBeNull();
});

test('M1: chia vòng đều 2–3 cặp, bài dưới 3 từ thì không có M1', function (int $words, array $sizes) {
    $rounds = QuestionCatalog::m1Rounds(range(1, $words));

    expect(array_map('count', $rounds))->toBe($sizes);
})->with([[3, [3]], [4, [2, 2]], [5, [3, 2]], [8, [3, 3, 2]], [9, [3, 3, 3]], [10, [3, 3, 2, 2]], [2, []]]);

test('M6: ghép hình–từ xác định theo bài, cân bằng khớp/không khớp, không bao giờ ghép từ với chính nó khi lệch', function () {
    $setup = fiveSetup(['M6']);
    $pairings = QuestionCatalog::m6Pairings($setup['payload']);
    $matched = count(array_filter($pairings, fn ($shown, $id) => $shown === $id, ARRAY_FILTER_USE_BOTH));

    expect($pairings)->toHaveCount(8)->and($matched)->toBe(4)
        ->and(QuestionCatalog::m6Pairings($setup['payload']))->toBe($pairings); // gọi lại cho cùng kết quả

    // Gói gửi bé phản ánh đúng ghép đôi: từ hiện ra là từ của ghép đôi.
    foreach (fiveBuild($setup)['questions'] as $q) {
        $shownId = $pairings[$q['wordId']];
        $shown = collect($setup['payload']['words'])->firstWhere('id', $shownId)['headword'];
        expect($q['shownWord'])->toBe($shown);
    }
});

test('chấm ở máy chủ: N1 và L1 đúng khi chạm đầu là chính từ', function (string $game) {
    $setup = fiveSetup([$game]);
    $w = $setup['words'];

    fivePut($setup, [
        ['game' => $game, 'word_id' => $w[0]->id, 'choices' => [$w[0]->id]],
        ['game' => $game, 'word_id' => $w[1]->id, 'choices' => [$w[2]->id, $w[1]->id]],
    ])->assertOk();

    $answers = Attempt::query()->firstOrFail()->answers;
    expect($answers->firstWhere('word_id', $w[0]->id)->is_correct)->toBeTrue()
        ->and($answers->firstWhere('word_id', $w[1]->id)->is_correct)->toBeFalse()
        ->and($answers->firstWhere('word_id', $w[1]->id)->tries)->toBe(2)
        ->and($answers->pluck('game_code')->unique()->all())->toBe([$game]);
})->with(['N1', 'L1']);

test('chấm M6: đáp án đúng là 1 (khớp) hoặc 0 (không khớp) theo ghép đôi của bài; lựa chọn lạ bị từ chối', function () {
    $setup = fiveSetup(['M6']);
    $pairings = QuestionCatalog::m6Pairings($setup['payload']);
    $w = $setup['words'];
    $matching = collect($w)->first(fn (Word $x) => $pairings[$x->id] === $x->id);
    $mismatching = collect($w)->first(fn (Word $x) => $pairings[$x->id] !== $x->id);

    fivePut($setup, [
        ['game' => 'M6', 'word_id' => $matching->id, 'choices' => [1]],        // khớp, chọn Đúng: đúng
        ['game' => 'M6', 'word_id' => $mismatching->id, 'choices' => [1, 0]],  // không khớp, chọn Đúng (sai) rồi Sai
    ])->assertOk();

    $answers = Attempt::query()->firstOrFail()->answers;
    expect($answers->firstWhere('word_id', $matching->id)->is_correct)->toBeTrue()
        ->and($answers->firstWhere('word_id', $mismatching->id)->is_correct)->toBeFalse()
        ->and($answers->firstWhere('word_id', $mismatching->id)->tries)->toBe(2);

    fivePut($setup, [['game' => 'M6', 'word_id' => $matching->id, 'choices' => [7]]])->assertStatus(422);
});

test('M1: mỗi từ của vòng một dòng kết quả; chạm sai trước rồi đúng thì cặp đó tính sai lần đầu', function () {
    $setup = fiveSetup(['M1']);
    $w = $setup['words'];
    $round = QuestionCatalog::m1Rounds(array_map(fn (Word $x) => $x->id, $w))[0];

    fivePut($setup, [
        ['game' => 'M1', 'word_id' => $round[0], 'choices' => [$round[0]]],
        ['game' => 'M1', 'word_id' => $round[1], 'choices' => [$round[2], $round[1]]],
        ['game' => 'M1', 'word_id' => $round[2], 'choices' => [$round[2]]],
    ])->assertOk();

    $answers = Attempt::query()->firstOrFail()->answers;
    expect($answers)->toHaveCount(3)
        ->and($answers->firstWhere('word_id', $round[0])->is_correct)->toBeTrue()
        ->and($answers->firstWhere('word_id', $round[1])->is_correct)->toBeFalse()
        ->and($answers->firstWhere('word_id', $round[1])->tries)->toBe(2);
});

test('N2 không chấm điểm: nhận nhưng không ghi dòng kết quả, không tính vào điểm và tổng', function () {
    $setup = fiveSetup(['N2', 'N1'], 4);
    $w = $setup['words'];
    $n2 = array_map(fn (Word $x) => ['game' => 'N2', 'word_id' => $x->id, 'choices' => [$x->id]], $w);
    $n1 = array_map(fn (Word $x) => ['game' => 'N1', 'word_id' => $x->id, 'choices' => [$x->id]], $w);

    // Thiếu N1 → chưa nộp được; N2 một mình không đủ.
    fivePut($setup, $n2, finished: true)->assertStatus(422);

    fivePut($setup, [...$n2, ...$n1], finished: true)->assertOk()->assertJson(['finished' => true, 'score' => 4, 'total' => 4]);
    $attempt = Attempt::query()->firstOrFail();
    expect($attempt->answers()->count())->toBe(4)
        ->and($attempt->answers()->where('game_code', 'N2')->exists())->toBeFalse();
});

test('bài chỉ có N2: nhận kết quả và nộp được, điểm 0 trên tổng 0 (không có câu chấm)', function () {
    $setup = fiveSetup(['N2'], 3);
    $answers = array_map(fn (Word $x) => ['game' => 'N2', 'word_id' => $x->id, 'choices' => [$x->id]], $setup['words']);

    fivePut($setup, $answers, finished: true)->assertOk()->assertJson(['finished' => true, 'score' => 0, 'total' => 0]);
});

test('nộp đủ năm trò: điểm và tổng chỉ tính các câu chấm điểm (M1 mỗi cặp một câu, M6 mỗi từ một câu)', function () {
    $setup = fiveSetup(['N2', 'N1', 'M1', 'M6', 'L1']);
    $ids = array_map(fn (Word $x) => $x->id, $setup['words']);
    $pairings = QuestionCatalog::m6Pairings($setup['payload']);
    $answers = [];
    foreach ($ids as $id) {
        $answers[] = ['game' => 'N2', 'word_id' => $id, 'choices' => [$id]];
        $answers[] = ['game' => 'N1', 'word_id' => $id, 'choices' => [$id]];
        $answers[] = ['game' => 'M1', 'word_id' => $id, 'choices' => [$id]];
        $answers[] = ['game' => 'M6', 'word_id' => $id, 'choices' => [$pairings[$id] === $id ? 1 : 0]];
        $answers[] = ['game' => 'L1', 'word_id' => $id, 'choices' => [$id]];
    }

    fivePut($setup, $answers, finished: true)->assertOk()->assertJson(['finished' => true, 'score' => 32, 'total' => 32]); // 4 trò × 8 từ
    expect(Attempt::query()->firstOrFail()->answers()->count())->toBe(32);
});

test('games(): mỗi trò có số từ tối thiểu riêng (M1 ≥ 3, N1/L1/M6 ≥ 2, N2 ≥ 1)', function () {
    $payload = fn (int $n) => ['games' => ['N2', 'N1', 'M1', 'M6', 'L1'], 'words' => array_map(
        fn (int $i): array => ['id' => $i, 'headword' => 'w'.$i, 'meaning_vi' => 'm'.$i],
        range(1, $n),
    )];

    expect(QuestionCatalog::games($payload(1)))->toBe(['N2'])
        ->and(QuestionCatalog::games($payload(2)))->toBe(['N2', 'N1', 'M6', 'L1'])
        ->and(QuestionCatalog::games($payload(3)))->toBe(['N2', 'N1', 'M1', 'M6', 'L1']);
});

test('L1 không lấy hai đáp án trùng nghĩa và vẫn dựng được khi ít từ khác nghĩa', function () {
    $payload = ['title' => 'x', 'games' => ['L1'], 'words' => [
        ['id' => 1, 'headword' => 'cat', 'meaning_vi' => 'mèo'],
        ['id' => 2, 'headword' => 'kitty', 'meaning_vi' => 'mèo'],
        ['id' => 3, 'headword' => 'dog', 'meaning_vi' => 'chó'],
    ]];

    foreach (app(BuildPlaySession::class)->handle($payload, 'preview')['questions'] as $q) {
        $labels = array_column($q['options'], 'label');
        expect($labels)->toBe(array_values(array_unique($labels)));
    }
});

test('trộn câu chỉ trộn trong từng trò, các trò vẫn theo thứ tự bài', function () {
    $setup = fiveSetup(['N1', 'L1']);
    $payload = [...$setup['payload'], 'settings' => ['shuffle_questions' => true]];

    $games = array_column(app(BuildPlaySession::class)->handle($payload, 'preview')['questions'], 'game');

    expect($games)->toBe([...array_fill(0, 8, 'N1'), ...array_fill(0, 8, 'L1')]);
});

test('AnswerProof::pairProof khớp công thức sha256(salt:từ:hình)', function () {
    expect(AnswerProof::pairProof('abc', 5, 7))->toBe(hash('sha256', 'abc:5:7'));
});
