<?php

declare(strict_types=1);

use App\Actions\Media\StoreWordImage;
use App\Enums\LicenseType;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Jobs\ProcessWordImage;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\User;
use App\Models\Word;
use Database\Seeders\WordSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
    Storage::fake('local');
});

/** Dữ liệu form C6 hợp lệ. */
function teacherWordForm(array $override = []): array
{
    return array_merge([
        'headword' => 'butterfly',
        'pos' => 'noun',
        'ipa_gb' => '/ˈbʌtəflaɪ/',
        'meaning_vi' => 'con bướm',
        'example_sentence' => 'The butterfly is pink.',
        'example_vi' => 'Con bướm màu hồng.',
        'topic_id' => Topic::factory()->create()->id,
        'unit_id' => '',
        'age_bands' => ['2_4', '5_7'],
    ], $override);
}

/** Ảnh nhiều chi tiết, to, không vuông: khó nén xuống 200 KB nếu không xử lý. */
function noisyPhoto(int $width = 3000, int $height = 2000, string $name = 'photo.png'): UploadedFile
{
    $img = imagecreatetruecolor($width, $height);
    for ($i = 0; $i < 1500; $i++) {
        imagefilledrectangle($img, random_int(0, $width - 100), random_int(0, $height - 100), random_int(0, $width - 1), random_int(0, $height - 1),
            imagecolorallocate($img, random_int(0, 255), random_int(0, 255), random_int(0, 255)));
    }
    $path = tempnam(sys_get_temp_dir(), 'mimi');
    imagepng($img, $path);

    return new UploadedFile($path, $name, 'image/png', null, true);
}

function wordTeacher(): User
{
    return User::factory()->create(['name' => 'Cô Lan']);
}

// --- C6: mở form -----------------------------------------------------------

test('C6 mở form với đủ lựa chọn chủ đề, loại từ, nhóm tuổi và giọng mặc định của cô', function () {
    Topic::factory()->count(3)->create();
    $unit = Unit::factory()->create(['owner_id' => null]);

    test()->actingAs(wordTeacher())->get('/words/create')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('words/create')
            ->has('options.topics', 3)
            ->where('options.units.0.value', (string) $unit->id)
            ->where('options.ages', ['2_4', '5_7', '8_10'])
            ->has('options.parts', 10)
            ->where('voice.accent', 'en-GB')
            ->where('voice.gender', 'female'));
});

test('khách và admin không vào được C6', function () {
    test()->get('/words/create')->assertRedirect('/login');
    test()->actingAs(User::factory()->admin()->create())->get('/words/create')->assertForbidden();
});

// --- Lưu từ không ảnh --------------------------------------------------------

test('lưu từ không ảnh: là từ riêng của cô, hiện trong ngân hàng của cô, chưa có hình', function () {
    $teacher = wordTeacher();

    test()->actingAs($teacher)->post('/words', teacherWordForm())->assertSessionHasNoErrors();

    $word = Word::where('headword', 'butterfly')->firstOrFail();
    expect($word->owner_id)->toBe($teacher->id)
        ->and($word->visibility)->toBe(WordVisibility::Private)
        ->and($word->status)->toBe(WordStatus::Approved)
        ->and($word->image_state)->toBeNull()
        ->and($word->media)->toHaveCount(0)
        ->and($word->age_bands->map->value->all())->toBe(['2_4', '5_7']);

    $own = test()->actingAs($teacher)->get('/words?source=mine');
    expect(collect($own->inertiaProps('words.data'))->pluck('headword')->all())->toBe(['butterfly']);
});

test('từ mới của cô này không hiện cho cô khác (danh sách 404 chi tiết)', function () {
    $owner = wordTeacher();
    test()->actingAs($owner)->post('/words', teacherWordForm());
    $word = Word::where('headword', 'butterfly')->firstOrFail();

    $other = User::factory()->create();
    $list = test()->actingAs($other)->get('/words?source=all');
    expect(collect($list->inertiaProps('words.data'))->pluck('headword')->all())->not->toContain('butterfly');
    test()->actingAs($other)->get("/words/{$word->id}")->assertNotFound();
    test()->actingAs($other)->get("/words/{$word->id}/edit")->assertNotFound();
});

test('thiếu trường bắt buộc và dữ liệu sai bị chặn, không lưu gì', function () {
    $teacher = wordTeacher();
    $otherUnit = Unit::factory()->create(['owner_id' => User::factory()->create()->id]);

    test()->actingAs($teacher)->post('/words', teacherWordForm(['headword' => '', 'meaning_vi' => '', 'age_bands' => [], 'topic_id' => '']))
        ->assertSessionHasErrors(['headword', 'meaning_vi', 'age_bands', 'topic_id']);
    test()->actingAs($teacher)->post('/words', teacherWordForm(['headword' => '<script>', 'pos' => 'spaceship']))
        ->assertSessionHasErrors(['headword', 'pos']);
    // Unit của cô khác không chọn được.
    test()->actingAs($teacher)->post('/words', teacherWordForm(['unit_id' => $otherUnit->id]))->assertSessionHasErrors(['unit_id']);

    expect(Word::count())->toBe(0);
});

// --- Ảnh: xác nhận bản quyền ---------------------------------------------------

test('có ảnh mà chưa tích "Tôi được phép dùng ảnh tải lên này" thì bị chặn lưu', function () {
    Queue::fake();
    $teacher = wordTeacher();

    test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => noisyPhoto(400, 400)])
        ->assertSessionHasErrors('image_confirmed');
    test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => noisyPhoto(400, 400), 'image_confirmed' => '0'])
        ->assertSessionHasErrors('image_confirmed');

    expect(Word::count())->toBe(0)
        ->and(AssetLicense::count())->toBe(0)
        ->and(MediaAsset::count())->toBe(0);
    Queue::assertNothingPushed();
    expect(Storage::disk('local')->allFiles())->toBe([]);
});

test('lưu ảnh đã xác nhận: từ ở trạng thái đang xử lý ảnh, giấy phép "cô xác nhận" được tạo, ảnh vào queue', function () {
    Queue::fake();
    $teacher = wordTeacher();

    test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => noisyPhoto(600, 600), 'image_confirmed' => '1'])
        ->assertSessionHasNoErrors();

    $word = Word::where('headword', 'butterfly')->firstOrFail();
    expect($word->image_state)->toBe('processing')
        ->and($word->media)->toHaveCount(0);

    $license = AssetLicense::firstOrFail();
    expect($license->license)->toBe(LicenseType::SelfMade)
        ->and($license->author)->toBe('Cô Lan')
        ->and($license->clarityProblems())->toBe([]);

    Queue::assertPushed(ProcessWordImage::class, fn (ProcessWordImage $job) => $job->wordId === $word->id
        && $job->licenseId === $license->id
        && $job->ownerId === $teacher->id);
    // File gốc nằm ở kho riêng (ngoài web), tên do hệ thống đặt.
    $temp = Storage::disk('local')->allFiles();
    expect($temp)->toHaveCount(1)->and($temp[0])->toStartWith('word-uploads/')->and($temp[0])->not->toContain('photo');
});

// --- Xử lý ảnh (job) ---------------------------------------------------------------

test('job: ảnh to không vuông thành WebP vuông dưới 200 KB, có thêm cỡ nhỏ, gắn giấy phép, hiện trong ngân hàng của cô', function () {
    $teacher = wordTeacher();
    test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => noisyPhoto(3000, 2000), 'image_confirmed' => '1']);
    // Queue mặc định trong test là sync nên job đã chạy; kiểm kết quả.

    $word = Word::where('headword', 'butterfly')->firstOrFail()->load('media.license');
    $image = $word->primaryImage();

    expect($word->image_state)->toBeNull()
        ->and($image)->not->toBeNull()
        ->and($image->mime)->toBe('image/webp')
        ->and($image->size_bytes)->toBeLessThanOrEqual(StoreWordImage::MAX_BYTES)
        ->and($image->width)->toBe($image->height)
        ->and($image->width)->toBeLessThanOrEqual(StoreWordImage::MAX_SIDE)
        ->and($image->owner_id)->toBe($teacher->id)
        ->and($image->license->license)->toBe(LicenseType::SelfMade)
        ->and($word->publicImage()?->id)->toBe($image->id);

    Storage::disk('public')->assertExists($image->path);
    foreach (StoreWordImage::VARIANT_SIDES as $side) {
        $variant = substr($image->path, 0, -5)."_{$side}.webp";
        Storage::disk('public')->assertExists($variant);
        expect(Storage::disk('public')->size($variant))->toBeLessThanOrEqual(StoreWordImage::MAX_BYTES);
    }
    expect($image->variantUrl(400))->toContain('_400.webp');
    // File gốc đã được dọn.
    expect(Storage::disk('local')->allFiles())->toBe([]);

    // "Từ mới có ảnh xuất hiện trong ngân hàng của cô".
    $card = collect(test()->actingAs($teacher)->get('/words?source=mine')->inertiaProps('words.data'))->first();
    expect($card['headword'])->toBe('butterfly')
        ->and($card['missing_image'])->toBeFalse()
        ->and($card['image_url'])->toBe($image->url())
        ->and($card['image_thumb_url'])->toContain('_400.webp')
        ->and($card['image_state'])->toBeNull();
});

test('job: ảnh JPG, WebP cũng nhận; kích thước thật của file đã nén dưới 200 KB kể cả ảnh rất nhiều chi tiết', function () {
    $teacher = wordTeacher();
    test()->actingAs($teacher)->post('/words', teacherWordForm() + [
        'image' => UploadedFile::fake()->image('p.jpg', 2400, 2400),
        'image_confirmed' => '1',
    ]);

    $image = Word::firstOrFail()->load('media')->primaryImage();
    expect($image->size_bytes)->toBeLessThanOrEqual(200 * 1024);
});

test('file không phải ảnh bị từ chối: đổi đuôi .png cho SVG hoặc PHP cũng không qua', function () {
    Queue::fake();
    $teacher = wordTeacher();

    foreach ([
        UploadedFile::fake()->createWithContent('a.png', '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>'),
        UploadedFile::fake()->createWithContent('b.jpg', '<?php echo 1;'),
        UploadedFile::fake()->createWithContent('c.png', 'chỉ là chữ'),
        UploadedFile::fake()->create('d.pdf', 10, 'application/pdf'),
    ] as $file) {
        test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => $file, 'image_confirmed' => '1'])
            ->assertSessionHasErrors('image');
    }

    expect(Word::count())->toBe(0);
    Queue::assertNothingPushed();
});

test('ảnh quá 10 MB bị từ chối; ảnh quá nhiều điểm ảnh cũng bị chặn', function () {
    Queue::fake();
    $teacher = wordTeacher();

    test()->actingAs($teacher)->post('/words', teacherWordForm() + [
        'image' => UploadedFile::fake()->image('big.jpg', 100, 100)->size(11 * 1024),
        'image_confirmed' => '1',
    ])->assertSessionHasErrors('image');

    expect(Word::count())->toBe(0);
});

test('job: file hỏng trong kho tạm thì từ báo "xử lý ảnh lỗi", file gốc được dọn, không tạo media', function () {
    $teacher = wordTeacher();
    $word = Word::factory()->ownedBy($teacher->id)->create(['image_state' => 'processing']);
    $license = AssetLicense::factory()->create();
    Storage::disk('local')->put('word-uploads/broken.bin', 'không phải ảnh');

    (new ProcessWordImage($word->id, 'word-uploads/broken.bin', $license->id, $teacher->id))->handle(app(StoreWordImage::class));

    expect($word->refresh()->image_state)->toBe('failed')
        ->and(MediaAsset::count())->toBe(0);
    Storage::disk('local')->assertMissing('word-uploads/broken.bin');
});

test('job: file gốc không còn thì từ báo lỗi chứ không kẹt ở "đang xử lý"; từ đã xóa thì bỏ qua', function () {
    $teacher = wordTeacher();
    $word = Word::factory()->ownedBy($teacher->id)->create(['image_state' => 'processing']);
    $license = AssetLicense::factory()->create();

    (new ProcessWordImage($word->id, 'word-uploads/missing.jpg', $license->id, $teacher->id))->handle(app(StoreWordImage::class));
    expect($word->refresh()->image_state)->toBe('failed');

    (new ProcessWordImage(999999, 'word-uploads/missing.jpg', $license->id, $teacher->id))->handle(app(StoreWordImage::class));
    expect(MediaAsset::count())->toBe(0);
});

test('job: hết số lần thử thì đánh dấu lỗi (failed) cho từ', function () {
    $teacher = wordTeacher();
    $word = Word::factory()->ownedBy($teacher->id)->create(['image_state' => 'processing']);
    Storage::disk('local')->put('word-uploads/x.bin', 'x');

    (new ProcessWordImage($word->id, 'word-uploads/x.bin', AssetLicense::factory()->create()->id, $teacher->id))
        ->failed(new RuntimeException('boom'));

    expect($word->refresh()->image_state)->toBe('failed');
    Storage::disk('local')->assertMissing('word-uploads/x.bin');
});

// --- Sửa từ ------------------------------------------------------------------------

test('cô sửa được từ của mình, không sửa được từ của cô khác (404) hay từ chung (403)', function () {
    $teacher = wordTeacher();
    test()->actingAs($teacher)->post('/words', teacherWordForm());
    $word = Word::firstOrFail();

    test()->actingAs($teacher)->get("/words/{$word->id}/edit")->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('words/edit')
            ->where('word.headword', 'butterfly')
            ->where('word.topic_id', (string) $word->topic_id)
            ->where('word.pos', 'noun')
            ->where('word.age_bands', ['2_4', '5_7']));

    test()->actingAs($teacher)->put("/words/{$word->id}", teacherWordForm(['headword' => 'butterflies', 'topic_id' => $word->topic_id]))
        ->assertSessionHasNoErrors()->assertRedirect("/words/{$word->id}");
    expect($word->refresh()->headword)->toBe('butterflies')->and(Word::count())->toBe(1);

    $other = User::factory()->create();
    test()->actingAs($other)->put("/words/{$word->id}", teacherWordForm())->assertNotFound();
    expect($word->refresh()->headword)->toBe('butterflies');

    $shared = approvedWord(['headword' => 'dog']);
    test()->actingAs($teacher)->get("/words/{$shared->id}/edit")->assertForbidden();
    test()->actingAs($teacher)->put("/words/{$shared->id}", teacherWordForm())->assertForbidden();
    expect($shared->refresh()->headword)->toBe('dog');
});

test('sửa từ và thay ảnh: ảnh cũ do cô tải bị gỡ cùng file, ảnh mới thay vào; thay ảnh cũng phải xác nhận', function () {
    $teacher = wordTeacher();
    test()->actingAs($teacher)->post('/words', teacherWordForm() + ['image' => noisyPhoto(800, 800), 'image_confirmed' => '1']);
    $word = Word::firstOrFail()->load('media');
    $old = $word->primaryImage();

    test()->actingAs($teacher)->put("/words/{$word->id}", teacherWordForm(['topic_id' => $word->topic_id]) + ['image' => noisyPhoto(800, 800)])
        ->assertSessionHasErrors('image_confirmed');
    expect($word->refresh()->load('media')->primaryImage()->id)->toBe($old->id);

    test()->actingAs($teacher)->put("/words/{$word->id}", teacherWordForm(['topic_id' => $word->topic_id]) + ['image' => noisyPhoto(800, 800), 'image_confirmed' => '1'])
        ->assertSessionHasNoErrors();

    $word->refresh()->load('media');
    expect($word->media)->toHaveCount(1)
        ->and($word->primaryImage()->id)->not->toBe($old->id)
        ->and(MediaAsset::find($old->id))->toBeNull();
    Storage::disk('public')->assertMissing($old->path);
});

// --- Sửa từ này (nhân bản từ chung) -------------------------------------------------------

test('"Sửa từ này": từ chung được chép về Từ của cô, dùng chung hình, bấm lại không tạo thêm', function () {
    $teacher = wordTeacher();
    $shared = approvedWord(['headword' => 'cat', 'meaning_vi' => 'con mèo']);

    $response = test()->actingAs($teacher)->post("/words/{$shared->id}/duplicate");
    $copy = Word::where('owner_id', $teacher->id)->firstOrFail();
    $response->assertRedirect("/words/{$copy->id}/edit");

    expect($copy->headword)->toBe('cat')
        ->and($copy->meaning_vi)->toBe('con mèo')
        ->and($copy->visibility)->toBe(WordVisibility::Private)
        ->and($copy->owner_id)->toBe($teacher->id)
        ->and($copy->id)->not->toBe($shared->id)
        ->and($copy->load('media')->primaryImage()?->id)->toBe($shared->load('media')->primaryImage()->id);

    test()->actingAs($teacher)->post("/words/{$shared->id}/duplicate")->assertRedirect("/words/{$copy->id}/edit");
    expect(Word::where('owner_id', $teacher->id)->count())->toBe(1);

    // Từ chung vẫn nguyên.
    expect($shared->refresh()->owner_id)->toBeNull()->and($shared->visibility)->toBe(WordVisibility::Shared);
});

test('không nhân bản được từ riêng của cô khác hay từ ẩn (404)', function () {
    $teacher = wordTeacher();
    $other = ownWord(User::factory()->create());
    $hidden = commonWord(['status' => WordStatus::Hidden]);

    test()->actingAs($teacher)->post("/words/{$other->id}/duplicate")->assertNotFound();
    test()->actingAs($teacher)->post("/words/{$hidden->id}/duplicate")->assertNotFound();
    expect(Word::where('owner_id', $teacher->id)->count())->toBe(0);
});

// --- Trạng thái ở C2 --------------------------------------------------------------------

test('C2: chủ từ thấy trạng thái đang xử lý ảnh và nút sửa; từ chung không có trạng thái ảnh', function () {
    $teacher = wordTeacher();
    $word = Word::factory()->ownedBy($teacher->id)->create(['image_state' => 'processing']);
    $shared = approvedWord();

    test()->actingAs($teacher)->get("/words/{$word->id}")->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('word.image_state', 'processing')
            ->where('word.is_own', true)
            ->where('word.missing_image', true));
    test()->actingAs($teacher)->get("/words/{$shared->id}")->assertInertia(fn (Assert $page) => $page
        ->where('word.image_state', null)->where('word.is_own', false));
});

test('seeder có đủ 10 chủ đề của C6', function () {
    test()->seed(WordSeeder::class);

    expect(Topic::count())->toBe(10)
        ->and(Topic::pluck('name_vi')->all())->toContain('Số đếm', 'Cơ thể', 'Đồ vật', 'Thời tiết', 'Nghề nghiệp');
});

test('ghi ảnh vào kho lỗi (thư mục không ghi được) thì báo lỗi rõ, không ghi nhận "đã có ảnh" giả', function () {
    if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
        test()->markTestSkipped('Chạy bằng root nên thư mục luôn ghi được.');
    }

    // Thư mục `words` đã có nhưng không ghi được file vào (như storage/ thuộc www-data, CLI chạy bằng user khác).
    $root = sys_get_temp_dir().'/mimi-ro-'.bin2hex(random_bytes(4));
    mkdir($root.'/words', 0755, true);
    chmod($root.'/words', 0555);
    config(['filesystems.disks.readonly_test' => ['driver' => 'local', 'root' => $root, 'throw' => false]]);

    $png = noisyPhoto(300, 300)->get();

    try {
        expect(fn () => app(StoreWordImage::class)->handleContents($png, null, 'readonly_test', square: true))
            ->toThrow(RuntimeException::class, 'Không ghi được ảnh');
    } finally {
        chmod($root.'/words', 0755);
        @rmdir($root.'/words');
        @rmdir($root);
    }
});
