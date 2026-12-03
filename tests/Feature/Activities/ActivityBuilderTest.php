<?php

declare(strict_types=1);

use App\Actions\Activities\PublishActivity;
use App\Actions\Play\BuildPlaySession;
use App\Enums\ActivityStatus;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Models\Attempt;
use App\Models\User;
use App\Models\Word;
use App\Support\Activities\GameCatalog;
use App\Support\Play\QuestionCatalog;
use Inertia\Testing\AssertableInertia as Assert;

// P1.08: trình tạo bài không AI. Tạo bài từ từ đã chọn, đổi trò, xem thử, xuất bản (bản chụp cố định), phân quyền.

/** Từ chung đã duyệt, có hình rõ giấy phép. */
function builderWords(int $count = 10, bool $withImage = true): array
{
    return collect(range(1, $count))->map(fn (): Word => commonWord([
        'status' => WordStatus::Approved,
        'visibility' => WordVisibility::Shared,
    ], withImage: $withImage))->all();
}

/** @return list<int> */
function builderIds(array $words): array
{
    return array_map(fn (Word $w): int => $w->getKey(), $words);
}

/** Bài nháp tạo qua đường thật (POST /activities). */
function builderDraft(User $teacher, ?array $words = null): Activity
{
    $words ??= builderWords();
    test()->actingAs($teacher)->post('/activities', ['word_ids' => builderIds($words)])->assertRedirect();

    return Activity::query()->where('owner_id', $teacher->getKey())->latest('id')->firstOrFail();
}

test('cô tạo bài từ 10 từ: bài nháp tự soạn, giữ thứ tự chọn, chuỗi trò gợi ý hợp bài', function () {
    $teacher = User::factory()->create();
    $words = builderWords(10);
    $ids = array_reverse(builderIds($words)); // thứ tự chọn khác thứ tự id

    $response = $this->actingAs($teacher)->post('/activities', ['word_ids' => $ids]);

    $activity = Activity::query()->firstOrFail();
    $response->assertRedirect(route('activities.games', $activity));
    expect($activity->owner_id)->toBe($teacher->id)
        ->and($activity->status)->toBe(ActivityStatus::Draft)
        ->and($activity->origin->value)->toBe('manual')
        ->and($activity->words->pluck('id')->all())->toBe($ids)
        ->and($activity->games)->toBe(['N2', 'N1', 'M1'])
        ->and($activity->visual_style)->toBe('mimi')
        ->and($activity->kid_can_pick_style)->toBeFalse()
        ->and($activity->title)->not->toBe('');
});

test('giọng của bài lấy từ cài đặt tài khoản của cô', function () {
    $teacher = User::factory()->create(['default_accent' => 'en-US', 'default_voice_gender' => 'male', 'default_speech_rate' => 'normal']);
    $activity = builderDraft($teacher);

    expect($activity->default_accent->value)->toBe('en-US')->and($activity->voice_gender->value)->toBe('male')->and($activity->speech_rate->value)->toBe('normal');
});

test('không chọn được từ riêng của cô khác, từ ẩn hay id không có; không chọn từ nào bị chặn', function () {
    $teacher = User::factory()->create();
    $other = User::factory()->create();
    $foreign = Word::factory()->ownedBy($other->id)->create();
    $hidden = commonWord(['status' => WordStatus::Hidden, 'visibility' => WordVisibility::Shared]);
    $ok = builderWords(1)[0];

    $this->actingAs($teacher)->post('/activities', ['word_ids' => [$ok->id, $foreign->id]])->assertSessionHasErrors('word_ids');
    $this->actingAs($teacher)->post('/activities', ['word_ids' => [$hidden->id]])->assertSessionHasErrors('word_ids');
    $this->actingAs($teacher)->post('/activities', ['word_ids' => [999999]])->assertSessionHasErrors('word_ids');
    $this->actingAs($teacher)->post('/activities', ['word_ids' => []])->assertSessionHasErrors('word_ids');
    $this->actingAs($teacher)->post('/activities', ['word_ids' => range(1, 101)])->assertSessionHasErrors('word_ids');
    expect(Activity::query()->count())->toBe(0);

    // Từ riêng của chính cô thì chọn được.
    $own = Word::factory()->ownedBy($teacher->id)->create();
    $this->actingAs($teacher)->post('/activities', ['word_ids' => [$own->id]])->assertRedirect();
    expect(Activity::query()->count())->toBe(1);
});

test('D1 và bước chọn từ hiện ra; chọn từ cho bài có sẵn thì mang theo các từ của bài', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher, builderWords(4));

    $this->actingAs($teacher)->get('/activities/new')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('activities/create'));

    $this->actingAs($teacher)->get('/activities/new/words')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('activities/pick-words')->where('activity', null)->has('words.data', 4));

    $this->actingAs($teacher)->get('/activities/new/words?activity='.$activity->id)->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('activity.id', $activity->id)->has('activity.words', 4));

    // Bài của cô khác: 404.
    $this->actingAs(User::factory()->create())->get('/activities/new/words?activity='.$activity->id)->assertNotFound();
});

test('D6: trò cần hình thì mờ kèm lý do khi thiếu hình; Ghép cặp cần từ 3 từ trở lên', function () {
    $teacher = User::factory()->create();
    $withImage = builderWords(2);
    $noImage = builderWords(1, withImage: false);
    $activity = builderDraft($teacher, [...$withImage, ...$noImage]);

    $this->actingAs($teacher)->get("/activities/{$activity->id}/games")->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('activities/games')
            ->where('availability.N2.available', true)
            ->where('availability.L1.available', true)
            ->where('availability.N1.available', false)
            ->where('availability.N1.reasons.0', ['code' => 'missing_images', 'count' => 1])
            ->where('availability.M6.available', false)
            ->where('availability.M1.available', false)
            // Chuỗi gợi ý ban đầu chỉ giữ trò hợp bài.
            ->where('activity.games', ['N2']));

    $two = builderDraft($teacher, builderWords(2));
    $this->actingAs($teacher)->get("/activities/{$two->id}/games")
        ->assertInertia(fn (Assert $page) => $page
            ->where('availability.M1.available', false)
            ->where('availability.M1.reasons.0', ['code' => 'min_words', 'min' => 3, 'count' => 2])
            ->where('availability.N1.available', true));
});

test('đổi trò bằng một chạm: lưu nháp tự động, theo thứ tự học, bỏ trò không hợp bài', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher);

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['games' => ['L1', 'N1']])
        ->assertOk()->assertJsonPath('games', ['N1', 'L1']);
    expect($activity->refresh()->games)->toBe(['N1', 'L1']);

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['games' => ['M6']])->assertOk();
    expect($activity->refresh()->games)->toBe(['M6']);

    // Mã trò lạ bị từ chối.
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['games' => ['ZZ']])->assertStatus(422);

    // Trò không hợp bài (hình bị mất) không lưu được dù máy khách gửi lên.
    $thin = builderDraft($teacher, builderWords(2));
    $this->actingAs($teacher)->patchJson("/activities/{$thin->id}", ['games' => ['N1', 'M1']])->assertOk()->assertJsonPath('games', ['N1']);
});

test('cài đặt chơi, giọng và tên bài lưu được; hẹn giờ và lời giải đang khóa', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher);

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", [
        'title' => '  Con vật quanh em  ',
        'settings' => ['shuffle_questions' => false, 'shuffle_options' => false, 'sound' => false, 'time_limit' => true, 'show_explanation' => true],
        'voice' => ['accent' => 'en-US', 'gender' => 'male', 'rate' => 'normal'],
    ])->assertOk();

    $activity->refresh();
    expect($activity->title)->toBe('Con vật quanh em')
        ->and($activity->game_settings)->toBe(['shuffle_questions' => false, 'shuffle_options' => false, 'time_limit' => false, 'sound' => false, 'show_explanation' => false])
        ->and($activity->default_accent->value)->toBe('en-US')->and($activity->voice_gender->value)->toBe('male')->and($activity->speech_rate->value)->toBe('normal');

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['title' => ''])->assertStatus(422);
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['voice' => ['accent' => 'fr-FR', 'gender' => 'male', 'rate' => 'normal']])->assertStatus(422);
});

test('style: mặc định luôn nằm trong tập bé được chọn; tắt "Cho bé tự chọn" thì chỉ còn style mặc định', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher);

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['kid_can_pick_style' => true, 'allowed_styles' => ['forest'], 'visual_style' => 'mimi'])
        ->assertOk()->assertJsonPath('allowed_styles', ['mimi', 'forest'])->assertJsonPath('kid_can_pick_style', true);

    // Đổi mặc định sang style chưa bật thì style đó tự được bật.
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['visual_style' => 'forest', 'allowed_styles' => ['mimi']])
        ->assertOk()->assertJsonPath('visual_style', 'forest')->assertJsonPath('allowed_styles', ['mimi', 'forest']);

    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['kid_can_pick_style' => false])
        ->assertOk()->assertJsonPath('allowed_styles', ['forest']);

    // Style chưa làm (Phase 2) bị từ chối.
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['visual_style' => 'ocean'])->assertStatus(422);
});

test('xuất bản tạo bản chụp cố định; sửa bài sau đó không đổi bản đã chụp', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher);
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['title' => 'Bài gốc', 'games' => ['N1', 'M6']])->assertOk();

    $this->actingAs($teacher)->post("/activities/{$activity->id}/publish")->assertRedirect(route('activities.preview', $activity));

    $snapshot = ActivitySnapshot::query()->firstOrFail();
    expect($activity->refresh()->status)->toBe(ActivityStatus::Published)
        ->and($snapshot->version)->toBe(1)
        ->and($snapshot->activity_id)->toBe($activity->id)
        ->and($snapshot->payload['title'])->toBe('Bài gốc')
        ->and($snapshot->payload['games'])->toBe(['N1', 'M6'])
        ->and($snapshot->payload['words'])->toHaveCount(10)
        ->and($snapshot->payload['words'][0])->toHaveKeys(['id', 'headword', 'ipa', 'meaning_vi', 'image_url'])
        ->and($snapshot->payload['voice'])->toBe(['accent' => 'en-GB', 'gender' => 'female', 'rate' => 'slow'])
        ->and($snapshot->payload['visual_style'])->toBe('mimi');

    // Cô sửa bài: đổi tên, đổi trò, bỏ bớt từ.
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['title' => 'Bài đã sửa', 'games' => ['L1']])->assertOk();
    $this->actingAs($teacher)->put("/activities/{$activity->id}/words", ['word_ids' => $activity->words()->limit(3)->pluck('words.id')->all()])->assertRedirect();

    $fresh = $snapshot->fresh();
    expect($fresh->payload)->toBe($snapshot->payload)
        ->and($fresh->payload['title'])->toBe('Bài gốc')
        ->and($fresh->payload['words'])->toHaveCount(10)
        ->and(ActivitySnapshot::query()->count())->toBe(1);
});

test('bản chụp không sửa được trực tiếp (nguyên tắc 2)', function () {
    $snapshot = ActivitySnapshot::factory()->create();

    expect(fn () => $snapshot->update(['payload' => ['title' => 'đổi']]))->toThrow(LogicException::class);
});

test('xuất bản lại: chưa đổi gì thì giữ nguyên bản; có đổi thì thành bản 2', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher);
    $publish = app(PublishActivity::class);

    $first = $publish->handle($activity);
    expect($publish->handle($activity->refresh())->id)->toBe($first->id)->and(ActivitySnapshot::query()->count())->toBe(1);

    $this->travel(5)->seconds();
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['title' => 'Tên mới'])->assertOk();
    $this->actingAs($teacher)->get("/activities/{$activity->id}/preview")
        ->assertInertia(fn (Assert $page) => $page->where('activity.has_unpublished_changes', true)->where('activity.version', 1));

    $second = $publish->handle($activity->refresh());
    expect($second->version)->toBe(2)->and($second->payload['title'])->toBe('Tên mới')->and($first->fresh()->payload['title'])->not->toBe('Tên mới');
    $this->actingAs($teacher)->get("/activities/{$activity->id}/preview")
        ->assertInertia(fn (Assert $page) => $page->where('activity.has_unpublished_changes', false)->where('activity.version', 2));
});

test('chặn xuất bản khi thiếu điều kiện: dưới 3 từ, hoặc không còn trò nào hợp bài', function () {
    $teacher = User::factory()->create();

    $few = builderDraft($teacher, builderWords(2));
    $this->actingAs($teacher)->from("/activities/{$few->id}/preview")->post("/activities/{$few->id}/publish")
        ->assertRedirect("/activities/{$few->id}/preview")->assertSessionHasErrors('publish');
    expect(ActivitySnapshot::query()->count())->toBe(0)->and($few->refresh()->status)->toBe(ActivityStatus::Draft);

    $none = builderDraft($teacher, builderWords(5));
    $this->actingAs($teacher)->patchJson("/activities/{$none->id}", ['games' => []])->assertOk();
    $this->actingAs($teacher)->post("/activities/{$none->id}/publish")->assertSessionHasErrors('publish');
    expect(ActivitySnapshot::query()->count())->toBe(0);

    // Đủ điều kiện thì xuất bản được.
    $this->actingAs($teacher)->patchJson("/activities/{$none->id}", ['games' => ['N1']])->assertOk();
    $this->actingAs($teacher)->post("/activities/{$none->id}/publish")->assertSessionHasNoErrors();
    expect(ActivitySnapshot::query()->count())->toBe(1);
});

test('trò mất điều kiện sau khi chọn (hình bị gỡ) thì không lọt vào bản chụp', function () {
    $teacher = User::factory()->create();
    $words = builderWords(4);
    $activity = builderDraft($teacher, $words);
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['games' => ['N2', 'N1', 'M6']])->assertOk();

    // Một từ mất hình.
    $words[0]->media()->detach();
    $snapshot = app(PublishActivity::class)->handle($activity->refresh());

    expect($snapshot->payload['games'])->toBe(['N2'])->and($snapshot->payload['words'][0]['image_url'])->toBeNull();
});

test('bản chụp chạy được trong khung chạy: 10 từ, đủ câu, không lộ đáp án rõ', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher, builderWords(10));
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", ['games' => ['N1', 'M6', 'M1']])->assertOk();
    $payload = app(PublishActivity::class)->handle($activity->refresh())->payload;

    expect(QuestionCatalog::games($payload))->toBe(['N1', 'M1', 'M6']);
    $session = app(BuildPlaySession::class)->handle($payload, 'preview');
    // 10 từ: N1 10 câu, M1 4 vòng (3+3+2... = 3+3+2+2), M6 10 câu.
    expect(collect($session['questions'])->groupBy('game')->map->count()->all())->toBe(['N1' => 10, 'M1' => 4, 'M6' => 10]);
    expect(json_encode($session))->not->toContain('"correct"');
});

test('"Trộn thứ tự đáp án" tắt thì các ô của Nghe và chạm theo thứ tự từ trong bài', function () {
    $words = builderWords(6);
    $payload = [
        'title' => 'x', 'games' => ['N1'], 'settings' => ['shuffle_questions' => false, 'shuffle_options' => false],
        'words' => array_map(fn (Word $w): array => ['id' => $w->id, 'headword' => $w->headword, 'ipa' => '', 'meaning_vi' => 'n'.$w->id, 'image_url' => '/i/'.$w->id.'.webp'], $words),
    ];

    foreach (range(1, 5) as $_) {
        foreach (app(BuildPlaySession::class)->handle($payload, 'preview')['questions'] as $q) {
            $ids = array_column($q['options'], 'id');
            $sorted = $ids;
            sort($sorted);
            expect($ids)->toBe($sorted);
        }
    }
});

test('xem thử: D7 có danh sách kiểm với liên kết từ thiếu; màn chơi xem thử không ghi attempt', function () {
    $teacher = User::factory()->create();
    $noImage = builderWords(1, withImage: false)[0];
    $activity = builderDraft($teacher, [...builderWords(4), $noImage]);

    $this->actingAs($teacher)->get("/activities/{$activity->id}/preview")->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('activities/preview')
            ->where('checklist.word_count', 5)
            ->where('checklist.images.have', 4)
            ->where('checklist.images.missing.0.id', $noImage->id)
            ->where('checklist.voice.have', 5)
            ->where('checklist.can_publish', true)
            ->where('frameUrl', "/activities/{$activity->id}/preview/play"));

    $html = $this->actingAs($teacher)->get("/activities/{$activity->id}/preview/play")->assertOk()
        ->assertHeader('Referrer-Policy', 'no-referrer')->getContent();
    expect($html)->toContain('id="play-data"')->toContain('"mode":"preview"')->toContain('"attemptEndpoint":null')->toContain('"student":null');
    expect(Attempt::query()->count())->toBe(0);
});

test('màn xem thử dùng đúng nội dung và cài đặt cô đã chọn (giống bản sẽ giao)', function () {
    $teacher = User::factory()->create();
    $activity = builderDraft($teacher, builderWords(10));
    $this->actingAs($teacher)->patchJson("/activities/{$activity->id}", [
        'title' => 'Bài xem thử', 'games' => ['M6'], 'settings' => ['sound' => false], 'voice' => ['accent' => 'en-US', 'gender' => 'male', 'rate' => 'medium'],
    ])->assertOk();

    $html = $this->actingAs($teacher)->get("/activities/{$activity->id}/preview/play")->getContent();
    preg_match('#<script id="play-data" type="application/json">(.*?)</script>#s', $html, $m);
    $props = json_decode($m[1], true);

    expect($props['title'])->toBe('Bài xem thử')
        ->and(collect($props['questions'])->pluck('game')->unique()->all())->toBe(['M6'])
        ->and($props['questions'])->toHaveCount(10)
        ->and($props['voice'])->toBe(['accent' => 'en-US', 'gender' => 'male', 'rate' => 'medium'])
        ->and($props['settings'])->toBe(['sound' => false]);

    // Cùng nội dung với bản chụp sau khi xuất bản.
    $snapshot = app(PublishActivity::class)->handle($activity->refresh());
    expect($snapshot->payload['title'])->toBe($props['title'])->and($snapshot->payload['games'])->toBe(['M6']);
});

test('Bài của tôi: tab Nháp và Đã xuất bản, chỉ thấy bài của mình', function () {
    $teacher = User::factory()->create();
    $other = User::factory()->create();
    $draft = builderDraft($teacher);
    $published = builderDraft($teacher);
    app(PublishActivity::class)->handle($published);
    builderDraft($other);

    $this->actingAs($teacher)->get('/activities')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('activities/index')
            ->where('tab', 'draft')->where('counts', ['draft' => 1, 'published' => 1])
            ->has('activities.data', 1)->where('activities.data.0.id', $draft->id));

    $this->actingAs($teacher)->get('/activities?tab=published')
        ->assertInertia(fn (Assert $page) => $page->where('tab', 'published')->has('activities.data', 1)
            ->where('activities.data.0.id', $published->id)->where('activities.data.0.version', 1)->where('activities.data.0.has_unpublished_changes', false));
});

test('phân quyền: cô khác nhận 404 ở mọi route của bài; khách chuyển về đăng nhập', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $activity = builderDraft($owner);
    $id = $activity->id;

    $this->actingAs($intruder);
    $this->get("/activities/{$id}/games")->assertNotFound();
    $this->patchJson("/activities/{$id}", ['title' => 'chiếm bài'])->assertNotFound();
    $this->put("/activities/{$id}/words", ['word_ids' => [1]])->assertNotFound();
    $this->get("/activities/{$id}/preview")->assertNotFound();
    $this->get("/activities/{$id}/preview/play")->assertNotFound();
    $this->post("/activities/{$id}/publish")->assertNotFound();
    expect($activity->refresh()->title)->not->toBe('chiếm bài')->and(ActivitySnapshot::query()->count())->toBe(0);

    auth()->logout();
    $this->get("/activities/{$id}/games")->assertRedirect('/login');
    $this->get('/activities')->assertRedirect('/login');
    $this->get("/activities/{$id}/preview/play")->assertRedirect('/login');
});

test('đổi bộ từ: bỏ trò không còn hợp (còn 2 từ thì hết Ghép cặp), thứ tự theo cô sắp', function () {
    $teacher = User::factory()->create();
    $words = builderWords(5);
    $activity = builderDraft($teacher, $words);
    expect($activity->games)->toBe(['N2', 'N1', 'M1']);

    $keep = [$words[3]->id, $words[1]->id];
    $this->actingAs($teacher)->put("/activities/{$activity->id}/words", ['word_ids' => $keep])
        ->assertRedirect(route('activities.games', $activity));

    $activity->refresh();
    expect($activity->words->pluck('id')->all())->toBe($keep)->and($activity->games)->toBe(['N2', 'N1']);
});

test('GameCatalog khai báo đủ năm trò theo thứ tự học, và khung chạy chơi được cả năm', function () {
    expect(GameCatalog::ORDER)->toBe(['N2', 'N1', 'M1', 'M6', 'L1'])
        ->and(array_diff(GameCatalog::ORDER, QuestionCatalog::SUPPORTED_GAMES))->toBe([]);
});
