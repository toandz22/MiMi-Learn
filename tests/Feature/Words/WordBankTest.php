<?php

declare(strict_types=1);

use App\Enums\AgeBand;
use App\Enums\LicenseType;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\User;
use App\Models\Word;
use Database\Seeders\WordSeeder;
use Inertia\Testing\AssertableInertia as Assert;

/** Cô giáo mới (đã xác nhận email). */
function bankTeacher(): User
{
    return User::factory()->create();
}

/** Từ chung đã duyệt, đã công khai, có hình rõ giấy phép. */
function approvedWord(array $attributes = [], array $license = []): Word
{
    return commonWord($attributes + [
        'status' => WordStatus::Approved,
        'visibility' => WordVisibility::Shared,
    ], $license);
}

/** Từ riêng của một cô, có hình. */
function ownWord(User $owner, array $attributes = []): Word
{
    $word = Word::factory()->ownedBy($owner->id)->create($attributes);
    $asset = MediaAsset::factory()->create(['asset_license_id' => AssetLicense::factory()->create()->id]);
    $word->media()->attach($asset->id, ['is_primary' => true, 'source' => 'uploaded']);

    return $word->refresh();
}

/** Danh sách headword (theo thứ tự) mà C1 trả về cho các bộ lọc này. */
function listed(User $teacher, array $query = []): array
{
    $page = test()->actingAs($teacher)->get('/words?'.http_build_query($query));
    $page->assertOk();

    return collect($page->inertiaProps('words.data'))->pluck('headword')->all();
}

// --- C1: danh sách, lọc, tìm ------------------------------------------------

test('C1 liệt kê từ kho chung đã duyệt, xếp theo chữ cái, đủ dữ liệu cho thẻ từ', function () {
    $topic = Topic::factory()->create(['name_vi' => 'Con vật']);
    approvedWord(['headword' => 'dog', 'ipa_gb' => '/dɒɡ/', 'meaning_vi' => 'con chó', 'topic_id' => $topic->id]);
    approvedWord(['headword' => 'cat', 'ipa_gb' => '/kæt/', 'meaning_vi' => 'con mèo', 'topic_id' => $topic->id]);

    $this->actingAs(bankTeacher())->get('/words')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('words/index')
            ->where('words.data.0.headword', 'cat')
            ->where('words.data.0.ipa_gb', '/kæt/')
            ->where('words.data.0.meaning_vi', 'con mèo')
            ->where('words.data.0.topic', 'Con vật')
            ->where('words.data.0.missing_image', false)
            ->where('words.data.1.headword', 'dog')
            ->where('words.meta.total', 2)
            ->where('filters.source', 'all'));
});

test('lọc theo chủ đề, nhóm tuổi và unit, kết hợp bằng AND', function () {
    $animals = Topic::factory()->create();
    $food = Topic::factory()->create();
    $unit1 = Unit::factory()->create(['owner_id' => null, 'name' => 'Unit 1']);
    $unit2 = Unit::factory()->create(['owner_id' => null, 'name' => 'Unit 2']);

    approvedWord(['headword' => 'cat', 'topic_id' => $animals->id, 'unit_id' => $unit1->id, 'age_bands' => [AgeBand::Age2To4]]);
    approvedWord(['headword' => 'dog', 'topic_id' => $animals->id, 'unit_id' => $unit2->id, 'age_bands' => [AgeBand::Age2To4, AgeBand::Age8To10]]);
    approvedWord(['headword' => 'apple', 'topic_id' => $food->id, 'unit_id' => $unit1->id, 'age_bands' => [AgeBand::Age5To7]]);
    $teacher = bankTeacher();

    expect(listed($teacher, ['topic' => $animals->id]))->toBe(['cat', 'dog'])
        ->and(listed($teacher, ['age' => '8_10']))->toBe(['dog'])
        ->and(listed($teacher, ['age' => '2_4']))->toBe(['cat', 'dog'])
        ->and(listed($teacher, ['unit' => $unit1->id]))->toBe(['apple', 'cat'])
        // Kết hợp: chủ đề Con vật VÀ unit 1 VÀ nhóm 2–4 → chỉ "cat".
        ->and(listed($teacher, ['topic' => $animals->id, 'unit' => $unit1->id, 'age' => '2_4']))->toBe(['cat'])
        ->and(listed($teacher, ['topic' => $food->id, 'age' => '2_4']))->toBe([]);
});

test('tìm theo từ tiếng Anh hoặc nghĩa tiếng Việt, và kết hợp được với bộ lọc', function () {
    $animals = Topic::factory()->create();
    $food = Topic::factory()->create();
    approvedWord(['headword' => 'cat', 'meaning_vi' => 'con mèo', 'topic_id' => $animals->id]);
    approvedWord(['headword' => 'catfish', 'meaning_vi' => 'cá trê', 'topic_id' => $animals->id]);
    approvedWord(['headword' => 'cake', 'meaning_vi' => 'bánh ngọt', 'topic_id' => $food->id]);
    approvedWord(['headword' => 'dog', 'meaning_vi' => 'con chó', 'topic_id' => $animals->id]);
    $teacher = bankTeacher();

    expect(listed($teacher, ['q' => 'cat']))->toBe(['cat', 'catfish'])
        ->and(listed($teacher, ['q' => 'CAT']))->toBe(['cat', 'catfish'])
        ->and(listed($teacher, ['q' => 'con chó']))->toBe(['dog'])
        ->and(listed($teacher, ['q' => 'bánh']))->toBe(['cake'])
        ->and(listed($teacher, ['q' => 'ca', 'topic' => $food->id]))->toBe(['cake'])
        ->and(listed($teacher, ['q' => 'không có từ này']))->toBe([]);
});

test('ký tự % và _ trong ô tìm chỉ khớp đúng chữ đã gõ', function () {
    approvedWord(['headword' => 'ice cream', 'meaning_vi' => 'kem 100% sữa']);
    approvedWord(['headword' => 'abc', 'meaning_vi' => 'xyz']);
    $teacher = bankTeacher();

    expect(listed($teacher, ['q' => '100%']))->toBe(['ice cream'])
        ->and(listed($teacher, ['q' => '%']))->toBe(['ice cream'])
        ->and(listed($teacher, ['q' => '_']))->toBe([]);
});

test('bộ lọc "Nguồn từ": Kho chung, Từ của cô, Tất cả', function () {
    $teacher = bankTeacher();
    approvedWord(['headword' => 'cat']);
    ownWord($teacher, ['headword' => 'butterfly']);

    expect(listed($teacher))->toBe(['butterfly', 'cat'])
        ->and(listed($teacher, ['source' => 'all']))->toBe(['butterfly', 'cat'])
        ->and(listed($teacher, ['source' => 'shared']))->toBe(['cat'])
        ->and(listed($teacher, ['source' => 'mine']))->toBe(['butterfly']);
});

test('bộ lọc không hợp lệ bị từ chối thay vì bỏ qua âm thầm', function () {
    $teacher = bankTeacher();

    $this->actingAs($teacher)->from('/words')->get('/words?age=11_99')->assertSessionHasErrors('age');
    $this->actingAs($teacher)->from('/words')->get('/words?source=others')->assertSessionHasErrors('source');
    $this->actingAs($teacher)->from('/words')->get('/words?topic=abc')->assertSessionHasErrors('topic');
});

test('phân trang 24 từ một trang và giữ bộ lọc khi sang trang sau', function () {
    $topic = Topic::factory()->create();
    foreach (range(1, 30) as $i) {
        approvedWord(['headword' => sprintf('word%02d', $i), 'topic_id' => $topic->id]);
    }
    $teacher = bankTeacher();

    $this->actingAs($teacher)->get('/words')
        ->assertInertia(fn (Assert $page) => $page
            ->has('words.data', 24)
            ->where('words.meta.total', 30)
            ->where('words.meta.last_page', 2));

    $this->actingAs($teacher)->get('/words?topic='.$topic->id.'&page=2')
        ->assertInertia(fn (Assert $page) => $page
            ->has('words.data', 6)
            ->where('words.data.0.headword', 'word25')
            ->where('filters.topic', (string) $topic->id));
});

test('lọc đủ lựa chọn: chủ đề, unit của cô và unit chung, đủ 3 nhóm tuổi', function () {
    $teacher = bankTeacher();
    $other = bankTeacher();
    Topic::factory()->create(['name_vi' => 'Con vật', 'sort_order' => 1]);
    Topic::factory()->create(['name_vi' => 'Đồ ăn', 'sort_order' => 2]);
    Unit::factory()->create(['owner_id' => null, 'curriculum' => null, 'name' => 'Unit chung']);
    Unit::factory()->create(['owner_id' => $teacher->id, 'curriculum' => null, 'name' => 'Unit của cô']);
    Unit::factory()->create(['owner_id' => $other->id, 'curriculum' => null, 'name' => 'Unit của cô khác']);

    $this->actingAs($teacher)->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('options.topics', fn ($topics) => collect($topics)->pluck('label')->all() === ['Con vật', 'Đồ ăn'])
        // Unit chung và unit của chính cô; không có unit của cô khác.
        ->where('options.units', fn ($units) => collect($units)->pluck('label')->sort()->values()->all() === ['Unit chung', 'Unit của cô'])
        ->where('options.ages', ['2_4', '5_7', '8_10']));
});

test('thẻ từ báo thiếu hình khi từ chưa có hình', function () {
    commonWord(['headword' => 'cat', 'status' => WordStatus::Approved, 'visibility' => WordVisibility::Shared], withImage: false);

    $this->actingAs(bankTeacher())->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('words.data.0.missing_image', true)
        ->where('words.data.0.image_url', null));
});

test('chính tả Mỹ chỉ gửi khi khác chính tả Anh', function () {
    approvedWord(['headword' => 'colour', 'spelling_us' => 'color']);
    approvedWord(['headword' => 'cat', 'spelling_us' => 'cat']);

    $this->actingAs(bankTeacher())->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('words.data.0.spelling_us', null)
        ->where('words.data.1.headword', 'colour')
        ->where('words.data.1.spelling_us', 'color'));
});

// --- Quyền xem: từ riêng, từ chưa duyệt, từ ẩn --------------------------------

test('cô không thấy từ riêng của cô khác ở danh sách, kể cả khi tìm đúng từ đó', function () {
    $teacher = bankTeacher();
    $other = bankTeacher();
    approvedWord(['headword' => 'cat']);
    ownWord($other, ['headword' => 'butterfly']);
    ownWord($teacher, ['headword' => 'zebra']);

    expect(listed($teacher))->toBe(['cat', 'zebra'])
        ->and(listed($teacher, ['q' => 'butterfly']))->toBe([])
        ->and(listed($teacher, ['source' => 'mine']))->toBe(['zebra'])
        ->and(listed($other))->toBe(['butterfly', 'cat']);
});

test('kho chung chỉ hiện từ đã duyệt và đã công khai', function () {
    $teacher = bankTeacher();
    approvedWord(['headword' => 'cat']);
    commonWord(['headword' => 'pending', 'status' => WordStatus::PendingReview, 'visibility' => WordVisibility::Shared]);
    commonWord(['headword' => 'needsfix', 'status' => WordStatus::NeedsFix, 'visibility' => WordVisibility::Shared]);
    commonWord(['headword' => 'hidden', 'status' => WordStatus::Hidden, 'visibility' => WordVisibility::Shared]);
    commonWord(['headword' => 'private', 'status' => WordStatus::Approved, 'visibility' => WordVisibility::Private]);

    expect(listed($teacher))->toBe(['cat']);
});

test('từ riêng của cô hiện cả khi đang chờ duyệt, trừ khi bị ẩn', function () {
    $teacher = bankTeacher();
    ownWord($teacher, ['headword' => 'mine-pending']);
    ownWord($teacher, ['headword' => 'mine-hidden', 'status' => WordStatus::Hidden]);

    expect(listed($teacher))->toBe(['mine-pending']);
});

test('ảnh thiếu giấy phép rõ ràng không hiện cho cô; từ vẫn hiện kèm nhãn thiếu hình', function () {
    $teacher = bankTeacher();
    // CC BY mà không có tác giả và không bật ghi nguồn: giấy phép chưa rõ ràng.
    $word = approvedWord(['headword' => 'cat'], [
        'license' => LicenseType::CcBy,
        'author' => null,
        'source_url' => 'https://example.com/cat',
        'attribution_required' => false,
    ]);

    $this->actingAs($teacher)->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('words.data.0.headword', 'cat')
        ->where('words.data.0.image_url', null)
        ->where('words.data.0.missing_image', true));

    $this->actingAs($teacher)->get("/words/{$word->id}")->assertInertia(fn (Assert $page) => $page
        ->where('word.image_url', null)
        ->where('word.missing_image', true)
        ->where('word.license', null));
});

test('ảnh đủ giấy phép hiện cho cô', function () {
    approvedWord(['headword' => 'cat']);

    $this->actingAs(bankTeacher())->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('words.data.0.missing_image', false)
        ->where('words.data.0.image_url', fn ($url) => is_string($url) && str_ends_with($url, 'placeholders/word.svg')));
});

test('dữ liệu gửi cho cô không lộ owner_id hay trường nội bộ', function () {
    $teacher = bankTeacher();
    ownWord($teacher, ['headword' => 'mine']);

    $this->actingAs($teacher)->get('/words')->assertInertia(fn (Assert $page) => $page
        ->missing('words.data.0.owner_id')
        ->missing('words.data.0.status')
        ->where('words.data.0.is_own', true));
});

// --- C2: chi tiết -----------------------------------------------------------

test('C2 trả đủ hình, từ, IPA, nghĩa, câu ví dụ, chủ đề, tuổi, unit và nguồn hình', function () {
    $topic = Topic::factory()->create(['name_vi' => 'Con vật']);
    $unit = Unit::factory()->create(['owner_id' => null, 'name' => 'Unit 1']);
    $word = approvedWord([
        'headword' => 'cat',
        'ipa_gb' => '/kæt/',
        'meaning_vi' => 'con mèo',
        'example_sentence' => 'I have a cat.',
        'example_vi' => 'Tôi có một con mèo.',
        'topic_id' => $topic->id,
        'unit_id' => $unit->id,
        'age_bands' => [AgeBand::Age2To4, AgeBand::Age5To7],
    ]);

    $this->actingAs(bankTeacher())->get("/words/{$word->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('words/show')
            ->where('word.headword', 'cat')
            ->where('word.ipa_gb', '/kæt/')
            ->where('word.meaning_vi', 'con mèo')
            ->where('word.example_sentence', 'I have a cat.')
            ->where('word.example_vi', 'Tôi có một con mèo.')
            ->where('word.topic', 'Con vật')
            ->where('word.unit', 'Unit 1')
            ->where('word.age_bands', ['2_4', '5_7'])
            ->where('word.missing_image', false)
            ->where('word.license.type', 'self_made')
            ->where('word.license.attribution_required', false)
            ->where('defaultAccent', 'en-GB'));
});

test('C2 hiện giấy phép CC BY kèm tác giả, nguồn và đoạn ghi nguồn', function () {
    $word = approvedWord(['headword' => 'cat'], [
        'license' => LicenseType::CcBy,
        'author' => 'Nguyễn Văn A',
        'source' => 'Openverse',
        'source_url' => 'https://example.com/photo/1',
        'attribution_required' => true,
        'attribution_text' => 'Ảnh: Nguyễn Văn A, CC BY.',
    ]);

    $this->actingAs(bankTeacher())->get("/words/{$word->id}")->assertInertia(fn (Assert $page) => $page
        ->where('word.license.type', 'cc_by')
        ->where('word.license.author', 'Nguyễn Văn A')
        ->where('word.license.source_url', 'https://example.com/photo/1')
        ->where('word.license.attribution_required', true)
        ->where('word.license.attribution_text', 'Ảnh: Nguyễn Văn A, CC BY.'));
});

test('liên kết nguồn không phải http(s) bị bỏ, không bao giờ thành javascript:', function () {
    $word = approvedWord(['headword' => 'cat'], [
        'license' => LicenseType::Cc0,
        'source_url' => 'javascript:alert(1)',
    ]);

    $this->actingAs(bankTeacher())->get("/words/{$word->id}")
        ->assertInertia(fn (Assert $page) => $page->where('word.license.source_url', null));
});

test('C2: cô xem được từ riêng của mình', function () {
    $teacher = bankTeacher();
    $word = ownWord($teacher, ['headword' => 'butterfly']);

    $this->actingAs($teacher)->get("/words/{$word->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('word.is_own', true)->where('word.status', 'pending_review'));
});

test('policy: từ riêng của cô khác trả 404, không lộ là có tồn tại', function () {
    $owner = bankTeacher();
    $intruder = bankTeacher();
    $word = ownWord($owner, ['headword' => 'butterfly']);

    $this->actingAs($intruder)->get("/words/{$word->id}")->assertNotFound();
    $this->actingAs($owner)->get("/words/{$word->id}")->assertOk();
});

test('policy: từ chung chưa duyệt, đã ẩn hoặc chưa công khai trả 404', function () {
    $teacher = bankTeacher();

    foreach ([
        ['status' => WordStatus::PendingReview, 'visibility' => WordVisibility::Shared],
        ['status' => WordStatus::NeedsFix, 'visibility' => WordVisibility::Shared],
        ['status' => WordStatus::Hidden, 'visibility' => WordVisibility::Shared],
        ['status' => WordStatus::Approved, 'visibility' => WordVisibility::Private],
    ] as $state) {
        $word = commonWord($state);
        $this->actingAs($teacher)->get("/words/{$word->id}")->assertNotFound();
    }

    $this->actingAs($teacher)->get('/words/999999')->assertNotFound();
});

test('policy: từ ẩn không hiện cho cả chủ từ ở trang chi tiết', function () {
    $teacher = bankTeacher();
    $word = ownWord($teacher, ['status' => WordStatus::Hidden]);

    $this->actingAs($teacher)->get("/words/{$word->id}")->assertNotFound();
});

// --- Truy cập --------------------------------------------------------------

test('khách chưa đăng nhập bị chuyển tới trang đăng nhập; admin không vào khu của cô', function () {
    $word = approvedWord();

    $this->get('/words')->assertRedirect('/login');
    $this->get("/words/{$word->id}")->assertRedirect('/login');

    $this->actingAs(User::factory()->admin()->create())->get('/words')->assertForbidden();
});

test('seeder: 100 từ mẫu hiện hết cho cô, lọc được theo unit mẫu', function () {
    $this->seed(WordSeeder::class);
    $teacher = bankTeacher();

    $this->actingAs($teacher)->get('/words')->assertInertia(fn (Assert $page) => $page
        ->where('words.meta.total', 100)
        ->has('options.topics', 10)
        ->has('options.units', 5));

    $unit = Unit::query()->orderBy('sort_order')->firstOrFail();
    $this->actingAs($teacher)->get('/words?unit='.$unit->id)
        ->assertInertia(fn (Assert $page) => $page->where('words.meta.total', 20));
});
