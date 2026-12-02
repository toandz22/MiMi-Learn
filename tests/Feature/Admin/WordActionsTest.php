<?php

declare(strict_types=1);

use App\Actions\Admin\ApproveWord;
use App\Actions\Admin\RejectWordImage;
use App\Actions\Admin\SaveWord;
use App\Actions\Media\StoreWordImage;
use App\Enums\LicenseType;
use App\Enums\WordStatus;
use App\Exceptions\ImageNotPublishable;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Topic;
use App\Models\Word;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

beforeEach(fn () => Storage::fake('public'));

/** @param array<string, mixed> $over */
function wordForm(Word $word, array $over = []): array
{
    $word->load('media.license');
    $license = $word->primaryImage()?->license;

    return [
        'headword' => $word->headword,
        'pos' => $word->pos->value,
        'ipa_gb' => $word->ipa_gb,
        'meaning_vi' => $word->meaning_vi,
        'topic_id' => $word->topic_id,
        'age_bands' => $word->age_bands->map->value->all(),
        'status' => $word->status->value,
        'license' => $license?->license->value,
        'author' => $license?->author,
        'source_url' => $license?->source_url,
        'attribution_required' => (bool) $license?->attribution_required,
        ...$over,
    ];
}

// ---------- Sửa từ ----------

test('admin sửa từ, phiên âm, nghĩa, chủ đề và nhóm tuổi', function () {
    $word = commonWord(['headword' => 'rabit']);
    $topic = Topic::factory()->create();

    app(SaveWord::class)->handle($word, wordForm($word, [
        'headword' => 'rabbit',
        'ipa_gb' => '/ˈræbɪt/',
        'meaning_vi' => 'con thỏ',
        'topic_id' => $topic->id,
        'age_bands' => ['2_4', '8_10'],
    ]));

    $word->refresh();
    expect($word->headword)->toBe('rabbit')
        ->and($word->ipa_gb)->toBe('/ˈræbɪt/')
        ->and($word->meaning_vi)->toBe('con thỏ')
        ->and($word->topic_id)->toBe($topic->id)
        ->and($word->age_bands->map->value->all())->toBe(['2_4', '8_10']);
});

test('thêm từ chung mới: không có chủ, dùng chung, chờ duyệt', function () {
    $word = app(SaveWord::class)->handle(null, [
        'headword' => 'cat', 'pos' => 'noun', 'ipa_gb' => '/kæt/', 'meaning_vi' => 'con mèo',
        'topic_id' => null, 'age_bands' => ['2_4'], 'status' => 'pending_review',
    ]);

    expect($word->owner_id)->toBeNull()
        ->and($word->visibility->value)->toBe('shared')
        ->and($word->status)->toBe(WordStatus::PendingReview);
});

// ---------- Thay ảnh ----------

test('thay ảnh: ra WebP dưới 200 KB, cạnh dài tối đa 800px, gắn giấy phép mới, hình cũ được gỡ khỏi từ', function () {
    $word = commonWord();
    $old = $word->primaryImage();

    app(SaveWord::class)->handle($word, wordForm($word, [
        'license' => 'cc_by', 'author' => 'An Nguyễn', 'source_url' => 'https://example.com/p/1', 'attribution_required' => true,
    ]), UploadedFile::fake()->image('rabbit.jpg', 2400, 1800));

    $word->refresh()->load('media.license');
    $new = $word->primaryImage();

    expect($new->id)->not->toBe($old->id)
        ->and($word->media)->toHaveCount(1)
        ->and($new->mime)->toBe('image/webp')
        ->and($new->size_bytes)->toBeLessThanOrEqual(StoreWordImage::MAX_BYTES)
        ->and(max($new->width, $new->height))->toBeLessThanOrEqual(800)
        ->and($new->license->license)->toBe(LicenseType::CcBy)
        ->and($new->license->author)->toBe('An Nguyễn');
    Storage::disk('public')->assertExists($new->path);
});

test('thay ảnh bắt buộc chọn giấy phép (nguyên tắc 3: không có hình thiếu giấy phép)', function () {
    $word = commonWord();

    expect(fn () => app(SaveWord::class)->handle($word, wordForm($word, ['license' => null]), UploadedFile::fake()->image('a.jpg')))
        ->toThrow(ValidationException::class);

    // Không để lại dòng media mồ côi.
    expect(MediaAsset::count())->toBe(1);
});

test('tệp không phải ảnh hợp lệ bị từ chối, không tạo media', function () {
    $word = commonWord();

    expect(fn () => app(SaveWord::class)->handle(
        $word,
        wordForm($word),
        UploadedFile::fake()->createWithContent('x.jpg', '<svg onload="alert(1)"></svg>'),
    ))->toThrow(ValidationException::class);

    expect(MediaAsset::count())->toBe(1);
});

test('ảnh lớn nhiều chi tiết vẫn nén được dưới 200 KB', function () {
    $img = imagecreatetruecolor(2000, 2000);
    for ($i = 0; $i < 1200; $i++) {
        imagefilledrectangle($img, random_int(0, 1900), random_int(0, 1900), random_int(0, 1999), random_int(0, 1999),
            imagecolorallocate($img, random_int(0, 255), random_int(0, 255), random_int(0, 255)));
    }
    $path = tempnam(sys_get_temp_dir(), 'img');
    imagepng($img, $path);

    $stored = app(StoreWordImage::class)->handle(new UploadedFile($path, 'noise.png', 'image/png', null, true));

    expect($stored['size_bytes'])->toBeLessThanOrEqual(StoreWordImage::MAX_BYTES);
});

test('thay ảnh trên từ đã duyệt thì từ quay về Chờ duyệt ảnh', function () {
    $word = commonWord(['status' => WordStatus::Approved]);

    app(SaveWord::class)->handle($word, wordForm($word, [
        'license' => 'self_made', 'author' => 'Mimi', 'status' => 'approved',
    ]), UploadedFile::fake()->image('new.png', 600, 600));

    expect($word->refresh()->status)->toBe(WordStatus::PendingReview);
});

// ---------- Đổi giấy phép ----------

test('admin đổi giấy phép của hình hiện có', function () {
    $word = commonWord();

    app(SaveWord::class)->handle($word, wordForm($word, [
        'license' => 'cc_by_sa', 'author' => 'Lan', 'source_url' => 'https://example.org/x', 'attribution_required' => false,
    ]));

    $license = $word->refresh()->load('media.license')->primaryImage()->license;
    expect($license->license)->toBe(LicenseType::CcBySa)
        ->and($license->author)->toBe('Lan')
        ->and($license->source_url)->toBe('https://example.org/x')
        ->and($license->attribution_required)->toBeTrue() // CC BY-SA luôn bắt buộc ghi nguồn
        ->and($license->checked_at)->toBeNull(); // đổi giấy phép thì phải kiểm lại
});

test('giấy phép dùng chung nhiều hình: đổi cho hình này không làm đổi hình khác', function () {
    $shared = AssetLicense::factory()->create();
    $a = commonWord(withImage: false);
    $b = commonWord(withImage: false);
    foreach ([$a, $b] as $w) {
        $w->media()->attach(MediaAsset::factory()->create(['asset_license_id' => $shared->id])->id, ['is_primary' => true]);
    }

    app(SaveWord::class)->handle($a, wordForm($a->refresh(), [
        'license' => 'cc0', 'author' => null, 'source_url' => 'https://example.org/cc0',
    ]));

    expect($shared->refresh()->license)->toBe(LicenseType::SelfMade)
        ->and($b->refresh()->load('media.license')->primaryImage()->license->id)->toBe($shared->id)
        ->and($a->refresh()->load('media.license')->primaryImage()->license->license)->toBe(LicenseType::Cc0);
});

// ---------- RÀNG BUỘC: không công khai ảnh thiếu giấy phép rõ ràng ----------

test('không duyệt công khai được từ chưa có hình', function () {
    $word = commonWord(withImage: false);

    expect(fn () => app(ApproveWord::class)->handle($word))->toThrow(ImageNotPublishable::class);
    expect($word->refresh()->status)->toBe(WordStatus::PendingReview);
});

test('không duyệt công khai được hình CC BY thiếu tác giả hoặc nguồn', function (array $license) {
    $word = commonWord([], ['license' => LicenseType::CcBy, ...$license]);

    expect(fn () => app(ApproveWord::class)->handle($word))->toThrow(ImageNotPublishable::class);
    expect($word->refresh()->status)->toBe(WordStatus::PendingReview);
})->with([
    'thiếu tác giả' => [['author' => null, 'source_url' => 'https://e.com/1', 'attribution_required' => true]],
    'thiếu nguồn' => [['author' => 'A', 'source_url' => null, 'attribution_required' => true]],
    'chưa bật ghi nguồn' => [['author' => 'A', 'source_url' => 'https://e.com/1', 'attribution_required' => false]],
]);

test('không duyệt công khai được hình Pexels/CC0 thiếu đường dẫn nguồn, hình tự tạo thiếu tác giả', function (LicenseType $type, array $license) {
    $word = commonWord([], ['license' => $type, ...$license]);

    expect(fn () => app(ApproveWord::class)->handle($word))->toThrow(ImageNotPublishable::class);
})->with([
    'pexels' => [LicenseType::PexelsLicense, ['source_url' => null, 'author' => 'A']],
    'cc0' => [LicenseType::Cc0, ['source_url' => '', 'author' => 'A']],
    'tự tạo' => [LicenseType::SelfMade, ['author' => null]],
]);

test('duyệt công khai được khi giấy phép rõ ràng: đã duyệt, dùng chung, ghi lúc kiểm tra', function () {
    $word = commonWord(['status' => WordStatus::NeedsFix, 'image_rejection_reason' => 'Mờ'], [
        'license' => LicenseType::CcBy, 'author' => 'An', 'source_url' => 'https://e.com/1',
        'attribution_required' => true, 'checked_at' => null,
    ]);

    app(ApproveWord::class)->handle($word);

    $word->refresh()->load('media.license');
    expect($word->status)->toBe(WordStatus::Approved)
        ->and($word->visibility->value)->toBe('shared')
        ->and($word->image_rejection_reason)->toBeNull()
        ->and($word->primaryImage()->license->checked_at)->not->toBeNull();
});

test('không lách ràng buộc bằng cách đặt trạng thái Đã duyệt rồi Lưu', function () {
    $word = commonWord([], ['license' => LicenseType::CcBy, 'author' => null, 'source_url' => null, 'attribution_required' => true]);

    expect(fn () => app(SaveWord::class)->handle($word, wordForm($word, ['status' => 'approved', 'headword' => 'doi-ten'])))
        ->toThrow(ImageNotPublishable::class);

    // Transaction rollback: không lưu gì, kể cả phần sửa chữ.
    $word->refresh();
    expect($word->status)->toBe(WordStatus::PendingReview)->and($word->headword)->not->toBe('doi-ten');
});

test('từ đã duyệt mà sửa giấy phép thành không rõ ràng thì bị chặn', function () {
    $word = commonWord(['status' => WordStatus::Approved]);

    expect(fn () => app(SaveWord::class)->handle($word, wordForm($word, [
        'status' => 'approved', 'license' => 'cc_by', 'author' => null, 'source_url' => null,
    ])))->toThrow(ImageNotPublishable::class);

    expect($word->refresh()->status)->toBe(WordStatus::Approved)
        ->and($word->load('media.license')->primaryImage()->license->license)->toBe(LicenseType::SelfMade);
});

test('Lưu một từ đã duyệt (chỉ sửa chữ) không làm đổi lúc kiểm tra giấy phép', function () {
    $checked = now()->subDays(10)->startOfSecond();
    $word = commonWord(['status' => WordStatus::Approved], ['checked_at' => $checked]);

    app(SaveWord::class)->handle($word, wordForm($word, ['meaning_vi' => 'nghĩa mới']));

    expect($word->refresh()->load('media.license')->primaryImage()->license->checked_at->equalTo($checked))->toBeTrue();
});

// ---------- Từ chối hình ----------

test('từ chối hình: ghi lý do và trả từ về Cần sửa', function () {
    $word = commonWord(['status' => WordStatus::Approved]);

    app(RejectWordImage::class)->handle($word, '  Ảnh bị mờ, không thấy rõ con vật.  ');

    expect($word->refresh()->status)->toBe(WordStatus::NeedsFix)
        ->and($word->image_rejection_reason)->toBe('Ảnh bị mờ, không thấy rõ con vật.');
});

test('từ chối hình bắt buộc có lý do', function (string $reason) {
    $word = commonWord(['status' => WordStatus::Approved]);

    expect(fn () => app(RejectWordImage::class)->handle($word, $reason))->toThrow(ValidationException::class);
    expect($word->refresh()->status)->toBe(WordStatus::Approved);
})->with(['rỗng' => '', 'toàn khoảng trắng' => '   ', 'quá ngắn' => 'ab']);
