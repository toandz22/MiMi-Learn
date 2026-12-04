<?php

declare(strict_types=1);

use App\Actions\Events\BuildEventsReport;
use App\Enums\AudioErrorKind;
use App\Enums\EventName;
use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\Event;
use App\Models\Student;
use App\Models\User;
use App\Models\Word;
use App\Support\Events\DeviceInfo;
use App\Support\Events\SentryScrubber;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Sentry\Event as SentryEvent;

// P1.15: đo lường sự kiện (docs/events.md). Chỉ id nội bộ và máy rút gọn; không tên bé, token, IP, user agent gốc.

const EVENTS_ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

/** @return array{assignment: Assignment, student: Student, words: list<Word>} */
function eventsSetup(): array
{
    $words = Word::factory()->count(3)->create()->all();
    $snapshot = ActivitySnapshot::factory()->create(['payload' => [
        'title' => 'Con vật quanh em',
        'games' => ['N1'],
        'settings' => ['shuffle_questions' => false],
        'words' => array_map(fn (Word $w): array => [
            'id' => $w->id, 'headword' => $w->headword, 'ipa' => 'x', 'meaning_vi' => $w->meaning_vi, 'image_url' => '/img/'.$w->id.'.webp',
        ], $words),
    ]]);
    $classroom = Classroom::factory()->create();

    return [
        'assignment' => Assignment::factory()->create(['activity_snapshot_id' => $snapshot->id, 'classroom_id' => $classroom->id]),
        'student' => Student::factory()->create(['classroom_id' => $classroom->id, 'display_name' => 'Bảo An']),
        'words' => $words,
    ];
}

/** Gửi trạng thái lượt chơi (mỗi từ chạm đúng ô của chính nó); `finished` để nộp. */
function eventsPut(Assignment $assignment, Student $student, array $words, string $key, bool $finished, string $userAgent = EVENTS_ANDROID_CHROME)
{
    return test()->withHeader('User-Agent', $userAgent)->putJson("/play/{$assignment->token}/attempts/{$key}", [
        'student_id' => $student->id,
        'finished' => $finished,
        'duration_sec' => 42,
        'answers' => array_map(fn (Word $w): array => ['game' => 'N1', 'word_id' => $w->id, 'choices' => [$w->id]], $words),
    ]);
}

function eventsAudio(Assignment|string $assignment, array $body)
{
    $token = $assignment instanceof Assignment ? $assignment->token : $assignment;

    return test()->withHeader('User-Agent', EVENTS_ANDROID_CHROME)->postJson("/play/{$token}/events", $body);
}

describe('ghi sự kiện phía máy chủ', function () {
    test('mở link ghi link_opened với máy rút gọn, không có bé', function () {
        ['assignment' => $assignment] = eventsSetup();

        $this->withHeader('User-Agent', EVENTS_ANDROID_CHROME)->get("/play/{$assignment->token}")->assertOk();

        $event = Event::query()->sole();
        expect($event->name)->toBe(EventName::LinkOpened)
            ->and($event->assignment_id)->toBe($assignment->id)
            ->and($event->classroom_id)->toBe($assignment->classroom_id)
            ->and($event->student_id)->toBeNull()
            ->and([$event->device_os, $event->device_browser, $event->device_type])->toBe(['android', 'chrome', 'mobile']);
    });

    test('token sai, và màn demo, không ghi gì', function () {
        eventsSetup();

        $this->get('/play/'.Str::random(32))->assertNotFound();
        $this->get('/demo')->assertOk();

        expect(Event::query()->count())->toBe(0);
    });

    test('chọn bé ghi student_picked kèm id bé', function () {
        ['assignment' => $assignment, 'student' => $student] = eventsSetup();

        $this->postJson("/play/{$assignment->token}/student", ['student_id' => $student->id])->assertOk();

        $event = Event::query()->sole();
        expect($event->name)->toBe(EventName::StudentPicked)->and($event->student_id)->toBe($student->id);
    });

    test('bé chọn bé không thuộc lớp (422) thì không ghi sự kiện', function () {
        ['assignment' => $assignment] = eventsSetup();
        $stranger = Student::factory()->create();

        $this->postJson("/play/{$assignment->token}/student", ['student_id' => $stranger->id])->assertUnprocessable();

        expect(Event::query()->count())->toBe(0);
    });

    test('lượt chơi: bắt đầu và hoàn thành mỗi loại ghi đúng một lần, gửi lại cùng khóa không ghi thêm', function () {
        ['assignment' => $assignment, 'student' => $student, 'words' => $words] = eventsSetup();
        $key = Str::random(24);

        eventsPut($assignment, $student, $words, $key, finished: false)->assertOk();
        eventsPut($assignment, $student, $words, $key, finished: false)->assertOk();
        expect(Event::query()->where('name', 'attempt_started')->count())->toBe(1)
            ->and(Event::query()->where('name', 'attempt_completed')->count())->toBe(0);

        eventsPut($assignment, $student, $words, $key, finished: true)->assertOk()->assertJson(['finished' => true]);
        eventsPut($assignment, $student, $words, $key, finished: true)->assertOk();

        expect(Event::query()->where('name', 'attempt_started')->count())->toBe(1);
        $completed = Event::query()->where('name', 'attempt_completed')->sole();
        expect($completed->student_id)->toBe($student->id)
            ->and($completed->attempt_id)->not->toBeNull()
            ->and($completed->props)->toBe(['score' => 3, 'total' => 3, 'duration_sec' => 42]);
    });

    test('gửi nộp ngay trong lần đầu: ghi cả bắt đầu lẫn hoàn thành', function () {
        ['assignment' => $assignment, 'student' => $student, 'words' => $words] = eventsSetup();

        eventsPut($assignment, $student, $words, Str::random(24), finished: true)->assertOk();

        expect(Event::query()->pluck('name')->map->value->sort()->values()->all())->toBe(['attempt_completed', 'attempt_started']);
    });

    test('đo lường hỏng không làm hỏng việc chơi', function () {
        ['assignment' => $assignment, 'student' => $student, 'words' => $words] = eventsSetup();
        Schema::drop('events');

        $this->get("/play/{$assignment->token}")->assertOk();
        eventsPut($assignment, $student, $words, Str::random(24), finished: true)->assertOk()->assertJson(['finished' => true]);
    });
});

describe('báo lỗi âm thanh từ máy bé', function () {
    test('mỗi loại lỗi hợp lệ được ghi với kind và máy rút gọn, trả 204', function (AudioErrorKind $kind) {
        ['assignment' => $assignment] = eventsSetup();

        eventsAudio($assignment, ['name' => 'audio_error', 'kind' => $kind->value])->assertNoContent();

        $event = Event::query()->sole();
        expect($event->name)->toBe(EventName::AudioError)
            ->and($event->props)->toBe(['kind' => $kind->value])
            ->and($event->assignment_id)->toBe($assignment->id)
            ->and($event->device_browser)->toBe('chrome');
    })->with(AudioErrorKind::cases());

    test('sự kiện khác, loại lỗi lạ, thiếu trường: bỏ qua, vẫn 204, không ghi', function (array $body) {
        ['assignment' => $assignment] = eventsSetup();

        eventsAudio($assignment, $body)->assertNoContent();

        expect(Event::query()->count())->toBe(0);
    })->with([
        'sự kiện không cho phép' => [['name' => 'attempt_completed', 'kind' => 'blocked']],
        'loại lỗi lạ' => [['name' => 'audio_error', 'kind' => 'boom']],
        'thiếu kind' => [['name' => 'audio_error']],
        'kind không phải chuỗi' => [['name' => 'audio_error', 'kind' => ['blocked']]],
        'rỗng' => [[]],
    ]);

    test('token sai hoặc link đã thu hồi: 204 và không ghi (không lộ link còn sống hay không)', function () {
        ['assignment' => $assignment] = eventsSetup();
        $revoked = Assignment::factory()->create(['classroom_id' => $assignment->classroom_id, 'activity_snapshot_id' => $assignment->activity_snapshot_id, 'revoked_at' => now()]);

        eventsAudio(Str::random(32), ['name' => 'audio_error', 'kind' => 'blocked'])->assertNoContent();
        eventsAudio($revoked, ['name' => 'audio_error', 'kind' => 'blocked'])->assertNoContent();

        expect(Event::query()->count())->toBe(0);
    });

    test('trường lạ bị bỏ, không vào props: không thể nhét chữ tự do (tên bé) vào bảng', function () {
        ['assignment' => $assignment] = eventsSetup();

        eventsAudio($assignment, ['name' => 'audio_error', 'kind' => 'blocked', 'student_name' => 'Bảo An', 'props' => ['x' => 1], 'ua' => 'abc'])->assertNoContent();

        expect(Event::query()->sole()->props)->toBe(['kind' => 'blocked']);
    });

    test('giới hạn tốc độ: quá 20 lần mỗi phút trên một link thì 429', function () {
        ['assignment' => $assignment] = eventsSetup();

        foreach (range(1, 20) as $i) {
            eventsAudio($assignment, ['name' => 'audio_error', 'kind' => 'blocked'])->assertNoContent();
        }
        eventsAudio($assignment, ['name' => 'audio_error', 'kind' => 'blocked'])->assertStatus(429);

        expect(Event::query()->count())->toBe(20);
    });

    test('gói chơi có địa chỉ báo lỗi (không chứa tên bé); xem thử thì không có', function () {
        ['assignment' => $assignment, 'student' => $student] = eventsSetup();
        $this->withSession(['play.student.'.$assignment->id => $student->id]);

        $props = $this->get("/play/{$assignment->token}")->assertOk()->viewData('props');

        expect($props['eventsEndpoint'])->toBe("/play/{$assignment->token}/events");

        $demo = $this->get('/demo')->assertOk()->viewData('props');
        expect($demo['eventsEndpoint'])->toBeNull();
    });
});

describe('bảo mật dữ liệu trẻ em', function () {
    test('bảng events chỉ có các cột được phép (không tên bé, token, IP, user agent gốc)', function () {
        $columns = collect(Schema::getColumnListing('events'))->sort()->values()->all();

        expect($columns)->toBe([
            'assignment_id', 'attempt_id', 'classroom_id', 'created_at', 'device_browser', 'device_os', 'device_type', 'id', 'name', 'props', 'student_id',
        ]);
    });

    test('sau một buổi chơi đầy đủ, không dòng nào chứa tên bé, token, IP hay user agent gốc', function () {
        ['assignment' => $assignment, 'student' => $student, 'words' => $words] = eventsSetup();

        $this->withHeader('User-Agent', EVENTS_ANDROID_CHROME)->get("/play/{$assignment->token}")->assertOk();
        $this->withHeader('User-Agent', EVENTS_ANDROID_CHROME)->postJson("/play/{$assignment->token}/student", ['student_id' => $student->id])->assertOk();
        eventsPut($assignment, $student, $words, Str::random(24), finished: true)->assertOk();
        eventsAudio($assignment, ['name' => 'audio_error', 'kind' => 'no_voice', 'student_name' => 'Bảo An']);

        $dump = json_encode(Event::query()->get()->toArray(), JSON_UNESCAPED_UNICODE);
        expect(Event::query()->count())->toBe(5)
            ->and($dump)->not->toContain('Bảo An')
            ->and($dump)->not->toContain($assignment->token)
            ->and($dump)->not->toContain('127.0.0.1')
            ->and($dump)->not->toContain('Mozilla')
            ->and($dump)->not->toContain('SM-A135F');
    });

    test('xóa bé thì xóa sự kiện của bé; sự kiện chưa gắn bé vẫn còn', function () {
        ['assignment' => $assignment, 'student' => $student] = eventsSetup();
        $this->get("/play/{$assignment->token}")->assertOk();
        $this->postJson("/play/{$assignment->token}/student", ['student_id' => $student->id])->assertOk();

        $student->delete();

        expect(Event::query()->pluck('name')->map->value->all())->toBe(['link_opened']);
    });
});

describe('rút gọn máy', function () {
    test('nhận ra hệ điều hành, trình duyệt và loại máy', function (string $ua, array $expected) {
        expect(array_values(DeviceInfo::fromUserAgent($ua)))->toBe($expected);
    })->with([
        'Android Chrome' => [EVENTS_ANDROID_CHROME, ['android', 'chrome', 'mobile']],
        'iPhone Safari' => ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1', ['ios', 'safari', 'mobile']],
        'iPhone trong Zalo' => ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo/24.3', ['ios', 'zalo', 'mobile']],
        'Android trong Zalo' => ['Mozilla/5.0 (Linux; Android 12; V2118) AppleWebKit/537.36 Chrome/114.0 Mobile Safari/537.36 Zalo/24.3.1', ['android', 'zalo', 'mobile']],
        'Facebook' => ['Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0]', ['android', 'facebook', 'mobile']],
        'Samsung Internet' => ['Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 SamsungBrowser/23.0 Chrome/115.0 Mobile Safari/537.36', ['android', 'samsung', 'mobile']],
        'iPad' => ['Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1', ['ios', 'safari', 'tablet']],
        'Android máy tính bảng' => ['Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 Chrome/120 Safari/537.36', ['android', 'chrome', 'tablet']],
        'Windows Edge' => ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36 Edg/120.0', ['windows', 'edge', 'desktop']],
        'Mac Safari' => ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.3 Safari/605.1.15', ['macos', 'safari', 'desktop']],
        'Linux Firefox' => ['Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:122.0) Gecko/20100101 Firefox/122.0', ['linux', 'firefox', 'desktop']],
        'không có user agent' => ['', ['other', 'other', 'other']],
        'chuỗi lạ' => ['curl/8.0', ['other', 'other', 'desktop']],
    ]);
});

describe('số liệu cho admin', function () {
    function eventsMake(EventName $name, string $os = 'android', string $browser = 'chrome', ?array $props = null, ?DateTimeInterface $at = null): Event
    {
        $event = Event::query()->create(['name' => $name, 'device_os' => $os, 'device_browser' => $browser, 'device_type' => 'mobile', 'props' => $props]);
        if ($at !== null) {
            $event->forceFill(['created_at' => $at])->save();
        }

        return $event;
    }

    test('đếm theo 7 và 30 ngày, tỷ lệ hoàn thành, lỗi âm thanh theo máy kèm lượt mở của máy đó', function () {
        foreach (range(1, 4) as $i) {
            eventsMake(EventName::LinkOpened);
        }
        eventsMake(EventName::LinkOpened, 'ios', 'zalo');
        eventsMake(EventName::LinkOpened, at: now()->subDays(20));
        eventsMake(EventName::LinkOpened, at: now()->subDays(45)); // ngoài 30 ngày
        eventsMake(EventName::AttemptStarted);
        eventsMake(EventName::AttemptStarted);
        eventsMake(EventName::AttemptStarted, at: now()->subDays(20));
        eventsMake(EventName::AttemptCompleted);
        eventsMake(EventName::AudioError, 'ios', 'zalo', ['kind' => 'blocked']);
        eventsMake(EventName::AudioError, 'ios', 'zalo', ['kind' => 'blocked']);
        eventsMake(EventName::AudioError, 'android', 'chrome', ['kind' => 'no_voice']);
        eventsMake(EventName::AudioError, 'android', 'chrome', ['kind' => 'no_voice'], now()->subDays(60)); // ngoài 30 ngày

        $report = (new BuildEventsReport)->handle();

        expect($report['totals']['link_opened'])->toBe(['d7' => 5, 'd30' => 6])
            ->and($report['totals']['attempt_started'])->toBe(['d7' => 2, 'd30' => 3])
            ->and($report['totals']['attempt_completed'])->toBe(['d7' => 1, 'd30' => 1])
            ->and($report['completionRate'])->toBe(['d7' => 50, 'd30' => 33])
            ->and($report['audioErrorTotal'])->toBe(3)
            ->and($report['audioErrors'])->toBe([
                ['os' => 'ios', 'browser' => 'zalo', 'kind' => 'blocked', 'count' => 2, 'opens' => 1],
                ['os' => 'android', 'browser' => 'chrome', 'kind' => 'no_voice', 'count' => 1, 'opens' => 5],
            ])
            ->and($report['daily'])->toHaveCount(7)
            ->and($report['daily'][0]['date'])->toBe(now()->toDateString())
            ->and($report['daily'][0]['counts']['link_opened'])->toBe(5);
    });

    test('chưa có sự kiện nào: số 0 và tỷ lệ hoàn thành là null (không chia cho 0)', function () {
        $report = (new BuildEventsReport)->handle();

        expect($report['completionRate'])->toBe(['d7' => null, 'd30' => null])
            ->and($report['audioErrors'])->toBe([])
            ->and($report['totals']['link_opened'])->toBe(['d7' => 0, 'd30' => 0]);
    });

    test('lệnh events:report in số liệu', function () {
        eventsMake(EventName::LinkOpened);
        eventsMake(EventName::AudioError, 'ios', 'zalo', ['kind' => 'blocked']);

        expect(Artisan::call('events:report'))->toBe(0);

        expect(Artisan::output())
            ->toContain('Mở link')
            ->toContain('Trình duyệt trong Zalo')
            ->toContain('Bị chặn tự phát');
    });

    test('lệnh events:prune xóa sự kiện quá hạn lưu và giữ phần còn lại', function () {
        config(['mimi.events.retention_days' => 90]);
        $old = eventsMake(EventName::LinkOpened, at: now()->subDays(91));
        $recent = eventsMake(EventName::LinkOpened, at: now()->subDays(89));

        $this->artisan('events:prune')->assertSuccessful();

        expect(Event::query()->find($old->id))->toBeNull()
            ->and(Event::query()->find($recent->id))->not->toBeNull();
    });

    test('trang /admin/measurement: admin xem được số liệu; cô giáo và khách thì không', function () {
        eventsMake(EventName::LinkOpened);
        eventsMake(EventName::AudioError, 'ios', 'zalo', ['kind' => 'blocked']);

        $this->get('/admin/measurement')->assertRedirect('/admin/login');
        $this->actingAs(User::factory()->create())->get('/admin/measurement')->assertForbidden();

        auth()->logout();
        $this->actingAs(User::factory()->admin()->create())->get('/admin/measurement')
            ->assertOk()
            ->assertSee(__('admin.measurement.title'))
            ->assertSee('Trình duyệt trong Zalo')
            ->assertSee('Bị chặn tự phát');
    });
});

describe('Sentry', function () {
    test('tắt khi không có DSN: không có biến môi trường thì không gửi gì', function () {
        expect(config('sentry.dsn'))->toBeNull()
            ->and(config('sentry.send_default_pii'))->toBeFalse();
    });

    test('báo lỗi được làm sạch: token trong URL, tên transaction, thông báo; cookie và body bị bỏ', function () {
        $token = Str::random(32);
        $event = SentryEvent::createEvent();
        $event->setRequest([
            'url' => "https://mimi.test/play/{$token}/attempts/abcdefabcdefabcdef",
            'query_string' => "ref=/play/{$token}",
            'cookies' => ['mimi_session' => 'secret'],
            'data' => ['student_id' => 5],
            'headers' => ['referer' => "/play/{$token}"],
        ]);
        $event->setTransaction("/play/{$token}");
        $event->setMessage("lỗi ở /play/{$token}/roster");

        $clean = SentryScrubber::beforeSend($event);

        expect($clean->getRequest())->toBe([
            'url' => 'https://mimi.test/play/{token}/attempts/abcdefabcdefabcdef',
            'query_string' => 'ref=/play/{token}',
        ])->and($clean->getTransaction())->toBe('/play/{token}')
            ->and($clean->getMessage())->toBe('lỗi ở /play/{token}/roster')
            ->and(json_encode($clean->getRequest()))->not->toContain($token);
    });
});
