<?php

declare(strict_types=1);

use App\Actions\Activities\PublishActivity;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

// P1.11: giao bài và link lớp. Link có token ngẫu nhiên, có hạn, thu hồi được, có giới hạn tốc độ; mọi lỗi token cùng một phản hồi.

/** Bài đã xuất bản của cô (10 từ có hình), đi qua đường thật: tạo nháp rồi xuất bản (chụp bản cố định). */
function assignPublished(User $teacher, int $words = 10): Activity
{
    $ids = collect(range(1, $words))->map(fn (): int => commonWord(['status' => WordStatus::Approved, 'visibility' => WordVisibility::Shared])->getKey())->all();
    test()->actingAs($teacher)->post('/activities', ['word_ids' => $ids])->assertRedirect();
    $activity = Activity::query()->where('owner_id', $teacher->getKey())->latest('id')->firstOrFail();
    app(PublishActivity::class)->handle($activity);

    return $activity->refresh();
}

/** @return array{teacher: User, classroom: Classroom, activity: Activity, students: list<Student>} */
function assignSetup(int $students = 3): array
{
    $teacher = User::factory()->create();
    $classroom = Classroom::factory()->create(['teacher_id' => $teacher->getKey(), 'name' => 'Lớp 5–7 tuổi A']);

    return [
        'teacher' => $teacher,
        'classroom' => $classroom,
        'activity' => assignPublished($teacher),
        'students' => Student::factory()->count($students)->create(['classroom_id' => $classroom->getKey()])->all(),
    ];
}

function assignBody(array $setup, array $override = []): array
{
    return [
        'activity_id' => $setup['activity']->getKey(),
        'classroom_id' => $setup['classroom']->getKey(),
        'due_date' => now('Asia/Ho_Chi_Minh')->addDays(5)->toDateString(),
        'accent' => 'en-GB',
        'voice_gender' => 'female',
        'speech_rate' => 'slow',
        'show_results_to_parent' => true,
        'allow_replay' => false,
        'kid_can_pick_style' => true,
        ...$override,
    ];
}

function assignCreate(array $setup, array $override = [])
{
    return test()->actingAs($setup['teacher'])->post('/assignments', assignBody($setup, $override));
}

function assignFinish(Assignment $assignment, Student $student, int $score = 8): Attempt
{
    return Attempt::factory()->create([
        'assignment_id' => $assignment->getKey(),
        'activity_snapshot_id' => $assignment->activity_snapshot_id,
        'student_id' => $student->getKey(),
        'finished_at' => now(),
        'score' => $score,
        'total' => 10,
    ]);
}

afterEach(fn () => Carbon::setTestNow());

describe('E1: tạo link giao bài', function () {
    test('cô tạo link: có snapshot, token 48 ký tự, hạn là cuối ngày, tin nhắn Zalo đủ tên bài, thời lượng, hạn, link', function () {
        $setup = assignSetup();
        $due = now('Asia/Ho_Chi_Minh')->addDays(5);

        $response = assignCreate($setup, ['due_date' => $due->toDateString()]);

        $assignment = Assignment::query()->firstOrFail();
        $response->assertRedirect(route('assignments.share', $assignment));
        expect($assignment->classroom_id)->toBe($setup['classroom']->getKey())
            ->and($assignment->token)->toHaveLength(48)->toMatch('/^[A-Za-z0-9]+$/')
            ->and($assignment->snapshot->activity_id)->toBe($setup['activity']->getKey())
            ->and($assignment->due_at->timezone('Asia/Ho_Chi_Minh')->format('Y-m-d H:i:s'))->toBe($due->toDateString().' 23:59:59')
            ->and($assignment->expires_at->equalTo($assignment->due_at))->toBeTrue()
            ->and($assignment->revoked_at)->toBeNull()
            ->and($assignment->allow_replay)->toBeFalse()
            ->and($assignment->zalo_message)
            ->toContain($setup['activity']->title)
            ->toContain($due->format('d/m/Y'))
            ->toContain("/play/{$assignment->token}")
            ->toContain('khoảng 6 phút'); // 10 từ × 3 trò × ~12 giây
    });

    test('giọng của lần giao và các tùy chọn được lưu vào lần giao', function () {
        $setup = assignSetup();

        assignCreate($setup, ['accent' => 'en-US', 'voice_gender' => 'male', 'speech_rate' => 'normal', 'show_results_to_parent' => false, 'allow_replay' => true, 'kid_can_pick_style' => false])->assertSessionHasNoErrors();

        $assignment = Assignment::query()->firstOrFail();
        expect($assignment->accent->value)->toBe('en-US')->and($assignment->voice_gender->value)->toBe('male')->and($assignment->speech_rate->value)->toBe('normal')
            ->and($assignment->show_results_to_parent)->toBeFalse()->and($assignment->allow_replay)->toBeTrue()->and($assignment->kid_can_pick_style)->toBeFalse();
    });

    test('màn E1 liệt kê lớp (kèm số bé) và bài đã xuất bản của cô; chọn sẵn bài từ D7 và lớp từ B3', function () {
        $setup = assignSetup(4);
        Classroom::factory()->create(['teacher_id' => $setup['teacher']->getKey(), 'name' => 'Lớp B']);
        Activity::factory()->create(['owner_id' => $setup['teacher']->getKey(), 'title' => 'Bài nháp', 'status' => 'draft']);

        $this->actingAs($setup['teacher'])->get('/assignments/create?activity='.$setup['activity']->getKey().'&classroom='.$setup['classroom']->getKey())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments/create')
                ->has('activities', 1)
                ->where('activities.0.id', $setup['activity']->getKey())
                ->where('activities.0.words_count', 10)
                ->has('classrooms', 2)
                ->where('selected.activity_id', $setup['activity']->getKey())
                ->where('selected.classroom_id', $setup['classroom']->getKey())
                ->where('openLinks.limit', 10));
    });

    test('sửa bài SAU khi giao không đổi bản chụp đã giao; giao lần sau (đã sửa) chụp bản mới', function () {
        $setup = assignSetup();
        assignCreate($setup);
        $first = Assignment::query()->firstOrFail();
        $payloadBefore = $first->snapshot->payload;

        $this->travel(5)->minutes(); // bản chụp có giờ xuất bản; sửa sau đó mới tính là "có thay đổi"
        $this->actingAs($setup['teacher'])->patchJson("/activities/{$setup['activity']->getKey()}", ['title' => 'Tên đã sửa'])->assertOk();

        $first->refresh();
        expect($first->snapshot->payload)->toBe($payloadBefore)->and($first->snapshot->version)->toBe(1);

        // Lần giao thứ hai: bài đã sửa nên chụp bản 2; lần giao đầu vẫn trỏ bản 1.
        assignCreate($setup);
        $second = Assignment::query()->latest('id')->firstOrFail();
        expect($second->snapshot->version)->toBe(2)->and($second->snapshot->payload['title'])->toBe('Tên đã sửa')
            ->and($first->refresh()->activity_snapshot_id)->not->toBe($second->activity_snapshot_id)
            ->and($first->snapshot->payload['title'])->not->toBe('Tên đã sửa');
    });

    test('giao hai lần khi bài chưa đổi dùng lại cùng một bản chụp (không tạo bản trùng)', function () {
        $setup = assignSetup();
        assignCreate($setup);
        assignCreate($setup);

        expect(Assignment::query()->count())->toBe(2)->and(ActivitySnapshot::query()->count())->toBe(1);
    });

    test('hạn mức link đang mở: đủ hạn mức thì không tạo thêm; thu hồi bớt thì tạo tiếp được', function () {
        config(['mimi.limits.open_links' => 2]);
        $setup = assignSetup();
        assignCreate($setup);
        assignCreate($setup)->assertSessionHasNoErrors();

        assignCreate($setup)->assertSessionHasErrors('limit');
        expect(Assignment::query()->count())->toBe(2);

        $this->actingAs($setup['teacher'])->post('/assignments/'.Assignment::query()->first()->getKey().'/revoke');
        assignCreate($setup)->assertSessionHasNoErrors();
        expect(Assignment::query()->count())->toBe(3);
    });

    test('kiểm tra: lớp bắt buộc, hạn không trước hôm nay, bài phải đã xuất bản', function () {
        $setup = assignSetup();
        $draft = Activity::factory()->create(['owner_id' => $setup['teacher']->getKey(), 'status' => 'draft']);

        assignCreate($setup, ['classroom_id' => null])->assertSessionHasErrors('classroom_id');
        assignCreate($setup, ['due_date' => now('Asia/Ho_Chi_Minh')->subDay()->toDateString()])->assertSessionHasErrors('due_date');
        assignCreate($setup, ['due_date' => 'không phải ngày'])->assertSessionHasErrors('due_date');
        assignCreate($setup, ['due_date' => now('Asia/Ho_Chi_Minh')->toDateString()])->assertSessionHasNoErrors(); // hôm nay vẫn được
        assignCreate($setup, ['activity_id' => $draft->getKey()])->assertSessionHasErrors('activity_id');
        assignCreate($setup, ['accent' => 'fr-FR'])->assertSessionHasErrors('accent');
        expect(Assignment::query()->count())->toBe(1);
    });

    test('"Bé chọn tên trong danh sách lớp" luôn bật: không có cờ nào để tắt, kể cả khi gửi thêm', function () {
        $setup = assignSetup();

        assignCreate($setup, ['kid_picks_name' => false, 'free_name' => true])->assertSessionHasNoErrors();

        expect(array_keys(Assignment::query()->firstOrFail()->getAttributes()))->not->toContain('kid_picks_name', 'free_name');
    });
});

describe('phân quyền: cô chỉ giao, xem, thu hồi trong phạm vi của mình', function () {
    test('cô không giao được lớp hay bài của cô khác', function () {
        $mine = assignSetup();
        $other = assignSetup();

        $this->actingAs($mine['teacher'])->post('/assignments', assignBody($mine, ['classroom_id' => $other['classroom']->getKey()]))->assertSessionHasErrors('classroom_id');
        $this->actingAs($mine['teacher'])->post('/assignments', assignBody($mine, ['activity_id' => $other['activity']->getKey()]))->assertSessionHasErrors('activity_id');

        expect(Assignment::query()->count())->toBe(0);
    });

    test('lớp đã lưu trữ không giao được; E1 không liệt kê lớp/bài của cô khác', function () {
        $mine = assignSetup();
        $other = assignSetup();
        $archived = Classroom::factory()->create(['teacher_id' => $mine['teacher']->getKey(), 'archived_at' => now()]);

        assignCreate($mine, ['classroom_id' => $archived->getKey()])->assertSessionHasErrors('classroom_id');

        $this->actingAs($mine['teacher'])->get('/assignments/create')->assertInertia(fn (Assert $page) => $page
            ->has('classrooms', 1)->where('classrooms.0.id', $mine['classroom']->getKey())
            ->has('activities', 1)->where('activities.0.id', $mine['activity']->getKey()));
        expect($other['classroom']->getKey())->not->toBe($mine['classroom']->getKey());
    });

    test('cô khác nhận 404 ở E2 và khi thu hồi (không lộ bài giao có tồn tại); khách về đăng nhập', function () {
        $mine = assignSetup();
        assignCreate($mine);
        $assignment = Assignment::query()->firstOrFail();
        $stranger = User::factory()->create();

        $this->actingAs($stranger)->get("/assignments/{$assignment->getKey()}/share")->assertNotFound();
        $this->actingAs($stranger)->post("/assignments/{$assignment->getKey()}/revoke")->assertNotFound();
        expect($assignment->refresh()->revoked_at)->toBeNull();

        auth()->logout();
        $this->get('/assignments')->assertRedirect('/login');
        $this->get("/assignments/{$assignment->getKey()}/share")->assertRedirect('/login');
        $this->post("/assignments/{$assignment->getKey()}/revoke")->assertRedirect('/login');
    });

    test('E3 chỉ liệt kê bài giao cho lớp của cô', function () {
        $mine = assignSetup();
        $other = assignSetup();
        assignCreate($mine);
        assignCreate($other);

        $this->actingAs($mine['teacher'])->get('/assignments')->assertInertia(fn (Assert $page) => $page->has('assignments.data', 1));
    });
});

describe('E2: gửi link', function () {
    test('E2 trả link tuyệt đối, tin nhắn Zalo, danh sách bé đã chơi/chưa chơi', function () {
        $setup = assignSetup(3);
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();
        assignFinish($assignment, $setup['students'][0]);
        // Lượt chưa xong không tính là đã chơi.
        Attempt::factory()->create(['assignment_id' => $assignment->getKey(), 'activity_snapshot_id' => $assignment->activity_snapshot_id, 'student_id' => $setup['students'][1]->getKey(), 'finished_at' => null]);

        $this->actingAs($setup['teacher'])->get("/assignments/{$assignment->getKey()}/share")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments/share')
                ->where('assignment.link', url("/play/{$assignment->token}"))
                ->where('assignment.status', 'open')
                ->where('assignment.classroom', 'Lớp 5–7 tuổi A')
                ->where('assignment.zalo_message', $assignment->zalo_message)
                ->where('played', 1)
                ->has('roster', 3)
                ->where('roster.0.played', true)
                ->where('roster.1.played', false));
    });

    test('bé đã lưu trữ không nằm trong danh sách "Bé nào đã chơi"', function () {
        $setup = assignSetup(2);
        $setup['students'][1]->update(['archived_at' => now()]);
        assignCreate($setup);

        $this->actingAs($setup['teacher'])->get('/assignments/'.Assignment::query()->firstOrFail()->getKey().'/share')
            ->assertInertia(fn (Assert $page) => $page->has('roster', 1));
    });
});

describe('E3: danh sách bài đã giao và thu hồi', function () {
    test('các tab Tất cả, Đang mở, Hết hạn, Đã thu hồi; trạng thái link và số bé đã chơi', function () {
        $setup = assignSetup(4);
        $snapshot = $setup['activity']->snapshots()->firstOrFail();
        $make = fn (array $state = []): Assignment => Assignment::factory()->create(['classroom_id' => $setup['classroom']->getKey(), 'activity_snapshot_id' => $snapshot->getKey(), ...$state]);
        $open = $make();
        $expired = $make(['expires_at' => now()->subDay(), 'due_at' => now()->subDay()]);
        $revoked = $make(['revoked_at' => now()]);
        $revokedAndExpired = $make(['revoked_at' => now(), 'expires_at' => now()->subDay()]); // thu hồi thắng hết hạn
        assignFinish($open, $setup['students'][0]);
        assignFinish($open, $setup['students'][1]);
        assignFinish($open, $setup['students'][1]); // chơi lại: vẫn tính một bé

        $ids = fn (string $tab): array => collect($this->actingAs($setup['teacher'])->get('/assignments'.($tab === 'all' ? '' : "?tab=$tab"))->viewData('page')['props']['assignments']['data'])->pluck('id')->sort()->values()->all();
        $sorted = fn (Assignment ...$a): array => collect($a)->pluck('id')->sort()->values()->all();

        expect($ids('all'))->toBe($sorted($open, $expired, $revoked, $revokedAndExpired))
            ->and($ids('open'))->toBe($sorted($open))
            ->and($ids('expired'))->toBe($sorted($expired))
            ->and($ids('revoked'))->toBe($sorted($revoked, $revokedAndExpired))
            ->and($ids('bậy'))->toBe($sorted($open, $expired, $revoked, $revokedAndExpired)); // tab lạ → Tất cả

        $this->actingAs($setup['teacher'])->get('/assignments')->assertInertia(fn (Assert $page) => $page
            ->where('tab', 'all')
            ->where('assignments.data', fn ($rows) => collect($rows)->firstWhere('id', $open->getKey()) === [
                'id' => $open->getKey(), 'title' => $snapshot->payload['title'], 'classroom' => 'Lớp 5–7 tuổi A',
                'due_at' => $open->due_at->toIso8601String(), 'status' => 'open', 'played' => 2, 'total' => 4,
            ] && collect($rows)->firstWhere('id', $expired->getKey())['status'] === 'expired'
                && collect($rows)->firstWhere('id', $revokedAndExpired->getKey())['status'] === 'revoked'));
    });

    test('Thu hồi đặt revoked_at; bấm lại không đổi giờ thu hồi đầu tiên', function () {
        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();

        Carbon::setTestNow('2026-12-10 08:00:00');
        $this->actingAs($setup['teacher'])->post("/assignments/{$assignment->getKey()}/revoke")->assertRedirect()->assertSessionHas('success');
        $first = $assignment->refresh()->revoked_at;
        expect($first)->not->toBeNull();

        Carbon::setTestNow('2026-12-11 08:00:00');
        $this->actingAs($setup['teacher'])->post("/assignments/{$assignment->getKey()}/revoke")->assertRedirect();
        expect($assignment->refresh()->revoked_at->equalTo($first))->toBeTrue();
    });

    test('"Kết quả" (E4) mở trang kết quả thật của P1.13 (không còn trang Sắp có)', function () {
        $setup = assignSetup();
        assignCreate($setup);

        $this->actingAs($setup['teacher'])->get('/assignments/'.Assignment::query()->firstOrFail()->getKey().'/results')
            ->assertInertia(fn (Assert $page) => $page->component('assignments/results'));
    });

    test('nút "Giao bài mới" ở B3 và "Giao bài cho lớp" ở D7 mở E1 (không còn trang Sắp có)', function () {
        $setup = assignSetup();

        $this->actingAs($setup['teacher'])->get('/assignments')->assertInertia(fn (Assert $page) => $page->component('assignments/index'));
        $this->actingAs($setup['teacher'])->get('/assignments/create?activity='.$setup['activity']->getKey())->assertInertia(fn (Assert $page) => $page->component('assignments/create'));
        $this->actingAs($setup['teacher'])->get("/classes/{$setup['classroom']->getKey()}")->assertOk();
    });
});

describe('/play/{token}: hết hạn, thu hồi, một phản hồi chung', function () {
    test('link đang mở chơi được; hết hạn hoặc thu hồi thì báo hết hạn', function () {
        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();

        $this->get("/play/{$assignment->token}")->assertOk();

        // Cô thu hồi qua đường thật.
        $this->actingAs($setup['teacher'])->post("/assignments/{$assignment->getKey()}/revoke");
        auth()->logout();
        $this->get("/play/{$assignment->token}")->assertNotFound()->assertSee('Link này đã hết hạn');

        // Hết hạn theo thời gian: qua cuối ngày hạn.
        $other = Assignment::factory()->create(['classroom_id' => $setup['classroom']->getKey(), 'activity_snapshot_id' => $assignment->activity_snapshot_id]);
        $this->get("/play/{$other->token}")->assertOk();
        Carbon::setTestNow($other->expires_at->copy()->addSecond());
        $this->get("/play/{$other->token}")->assertNotFound()->assertSee('Link này đã hết hạn');
    });

    test('hạn là CUỐI NGÀY: còn mở lúc 23:59 ngày hạn, hết ngay sau nửa đêm', function () {
        $setup = assignSetup();
        $date = '2026-12-20';
        Carbon::setTestNow(Carbon::parse('2026-12-18 09:00:00', 'Asia/Ho_Chi_Minh'));
        assignCreate($setup, ['due_date' => $date]);
        $assignment = Assignment::query()->firstOrFail();

        Carbon::setTestNow(Carbon::parse('2026-12-20 23:59:00', 'Asia/Ho_Chi_Minh'));
        $this->get("/play/{$assignment->token}")->assertOk();
        Carbon::setTestNow(Carbon::parse('2026-12-21 00:00:01', 'Asia/Ho_Chi_Minh'));
        $this->get("/play/{$assignment->token}")->assertNotFound();
    });

    test('token sai, sai khuôn dạng, hết hạn, thu hồi: CÙNG status, CÙNG nội dung (không lộ nguyên nhân)', function () {
        $setup = assignSetup();
        $snapshot = $setup['activity']->snapshots()->firstOrFail();
        $make = fn (array $state) => Assignment::factory()->create(['classroom_id' => $setup['classroom']->getKey(), 'activity_snapshot_id' => $snapshot->getKey(), ...$state]);
        $revoked = $make(['revoked_at' => now()]);
        $expired = $make(['expires_at' => now()->subDay()]);

        $bodies = collect([
            $this->get('/play/'.str_repeat('a', 48)),   // đúng khuôn dạng, không tồn tại
            $this->get('/play/ngan'),                    // sai khuôn dạng
            $this->get("/play/{$revoked->token}"),
            $this->get("/play/{$expired->token}"),
        ])->map(function ($response): array {
            $response->assertNotFound();

            return [$response->getStatusCode(), $response->getContent(), $response->headers->get('Cache-Control'), $response->headers->get('X-Robots-Tag')];
        });

        expect($bodies->unique()->count())->toBe(1)
            ->and($bodies->first()[1])->toContain('Link này đã hết hạn')->toContain('Cô giáo cần gửi lại link mới vào nhóm Zalo')
            ->not->toContain($revoked->token)->not->toContain($expired->token)
            ->and($bodies->first()[2])->toContain('no-store')->and($bodies->first()[3])->toContain('noindex');
    });

    test('đường ghi kết quả/style với token hỏng cũng 404 như nhau (token hết hạn không ghi được)', function () {
        $setup = assignSetup();
        $assignment = Assignment::factory()->revoked()->create(['classroom_id' => $setup['classroom']->getKey(), 'activity_snapshot_id' => $setup['activity']->snapshots()->firstOrFail()->getKey()]);

        $this->putJson("/play/{$assignment->token}/style", ['student_id' => $setup['students'][0]->getKey(), 'style' => 'mimi'])->assertNotFound();
        $this->putJson('/play/'.str_repeat('b', 48).'/style', ['student_id' => 1, 'style' => 'mimi'])->assertNotFound();
    });
});

describe('/play/{token}: token khó đoán, giới hạn tốc độ, không vào log', function () {
    test('token ngẫu nhiên: không trùng, không tuần tự, không chứa id, đủ entropy', function () {
        $setup = assignSetup();
        foreach (range(1, 6) as $_) {
            assignCreate($setup);
        }
        $tokens = Assignment::query()->orderBy('id')->pluck('token');

        expect($tokens->unique()->count())->toBe(6);
        foreach ($tokens as $token) {
            expect($token)->toHaveLength(48)->toMatch('/^[A-Za-z0-9]{48}$/')
                // 48 ký tự chữ-số khác nhau từ ít nhất 15 loại ký tự: không phải chuỗi lặp/đếm.
                ->and(count(array_unique(str_split($token))))->toBeGreaterThan(14);
        }
        // Hai token liền nhau không chung tiền tố dài (không sinh theo số thứ tự/thời gian).
        expect(substr($tokens[0], 0, 8))->not->toBe(substr($tokens[1], 0, 8));
    });

    test('giới hạn tốc độ theo (IP, token): vượt 120 lần/phút thì 429', function () {
        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();
        RateLimiter::clear('x');

        foreach (range(1, 120) as $_) {
            $this->get("/play/{$assignment->token}")->assertOk();
        }
        $this->get("/play/{$assignment->token}")->assertStatus(429);
    });

    test('dò token: mỗi lần mở link sai tính một lượt trượt theo IP; vượt hạn mức thì 429 dù đổi token mỗi lần', function () {
        config(['mimi.assignments.miss_limit' => 5]);

        foreach (range(1, 5) as $i) {
            $this->get('/play/'.str_pad((string) $i, 48, 'z'))->assertNotFound();
        }
        $this->get('/play/'.str_pad('99', 48, 'z'))->assertStatus(429);
    });

    test('mở link đúng không tính vào lượt trượt', function () {
        config(['mimi.assignments.miss_limit' => 2]);
        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();

        foreach (range(1, 6) as $_) {
            $this->get("/play/{$assignment->token}")->assertOk();
        }
    });

    test('token không xuất hiện trong log: link đúng, sai, thu hồi, bị chặn tốc độ', function () {
        $logged = [];
        Log::listen(function ($event) use (&$logged): void {
            $logged[] = $event->message.' '.json_encode($event->context);
        });

        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();
        $this->get("/play/{$assignment->token}")->assertOk();
        $this->actingAs($setup['teacher'])->post("/assignments/{$assignment->getKey()}/revoke");
        auth()->logout();
        $this->get("/play/{$assignment->token}")->assertNotFound();
        $this->putJson("/play/{$assignment->token}/style", ['student_id' => 1, 'style' => 'mimi'])->assertNotFound();
        config(['mimi.assignments.miss_limit' => 1]);
        $wrong = str_repeat('q', 48);
        $this->get("/play/{$wrong}");
        $this->get("/play/{$wrong}");

        expect(implode("\n", $logged))->not->toContain($assignment->token)->not->toContain($wrong);
    });
});

describe('link xem trước trong Zalo (Open Graph) và gói chơi', function () {
    test('link đúng có thẻ Open Graph: tên bài, mô tả, hình; phần <head> (thứ Zalo đọc) không có tên bé, tên lớp, tên cô', function () {
        $setup = assignSetup();
        assignCreate($setup);
        $assignment = Assignment::query()->firstOrFail();

        // Thân trang có danh sách bé và tên lớp (F1, P1.12) cho phụ huynh; thẻ xem trước nằm ở <head> và chỉ có chữ chung.
        $html = $this->get("/play/{$assignment->token}")->assertOk()->getContent();
        $html = substr($html, 0, (int) strpos($html, '</head>'));

        expect($html)->toContain('property="og:title" content="'.e($setup['activity']->title.' · bài tiếng Anh cho bé').'"')
            ->toContain('property="og:description"')
            ->toContain('property="og:image" content="'.url('og/play.png').'"')
            ->not->toContain($setup['students'][0]->display_name)
            ->not->toContain('Lớp 5–7 tuổi A')
            ->not->toContain($setup['teacher']->name);
        expect(file_exists(public_path('og/play.png')))->toBeTrue();
    });

    test('trang báo hết hạn không có thẻ Open Graph', function () {
        $this->get('/play/'.str_repeat('c', 48))->assertNotFound()->assertDontSee('og:title', false);
    });

    test('lần giao tắt "Cho bé chọn phong cách" thì bé không chọn được dù bài cho phép; bật thì chọn được', function () {
        $setup = assignSetup();
        $activity = $setup['activity'];
        $this->travel(5)->minutes();
        $this->actingAs($setup['teacher'])->patchJson("/activities/{$activity->getKey()}", ['allowed_styles' => ['mimi', 'forest'], 'visual_style' => 'mimi', 'kid_can_pick_style' => true])->assertOk();
        assignCreate($setup, ['kid_can_pick_style' => true]);
        assignCreate($setup, ['kid_can_pick_style' => false]);
        [$on, $off] = Assignment::query()->orderBy('id')->get()->all();

        auth()->logout();
        expect($this->get("/play/{$on->token}")->viewData('props')['style'])->toMatchArray(['canChoose' => true, 'allowed' => ['mimi', 'forest']])
            ->and($this->get("/play/{$off->token}")->viewData('props')['style'])->toMatchArray(['canChoose' => false, 'allowed' => ['mimi']]);

        $this->putJson("/play/{$off->token}/style", ['student_id' => $setup['students'][0]->getKey(), 'style' => 'forest'])->assertStatus(422);
        $this->putJson("/play/{$on->token}/style", ['student_id' => $setup['students'][0]->getKey(), 'style' => 'forest'])->assertOk();
    });

    test('giọng của lần giao đè giọng của bài trong gói chơi', function () {
        $setup = assignSetup();
        assignCreate($setup, ['accent' => 'en-US', 'voice_gender' => 'male', 'speech_rate' => 'normal']);
        $assignment = Assignment::query()->firstOrFail();

        expect($this->get("/play/{$assignment->token}")->viewData('props')['voice'])->toBe(['accent' => 'en-US', 'gender' => 'male', 'rate' => 'normal']);
    });
});
