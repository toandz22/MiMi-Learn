<?php

declare(strict_types=1);

use App\Enums\LicenseType;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use Illuminate\Database\QueryException;

/* Nguyên tắc 3: mọi ảnh/âm thanh gắn giấy phép ngay khi vào kho. */

test('không tạo được media_asset thiếu license', function () {
    expect(fn () => MediaAsset::create([
        'type' => 'image',
        'disk' => 'public',
        'path' => 'words/cat.webp',
        'mime' => 'image/webp',
        'size_bytes' => 1000,
    ]))->toThrow(QueryException::class);

    expect(MediaAsset::query()->count())->toBe(0);
});

test('không tạo được media_asset trỏ tới license không tồn tại', function () {
    expect(fn () => MediaAsset::create([
        'type' => 'image',
        'disk' => 'public',
        'path' => 'words/cat.webp',
        'mime' => 'image/webp',
        'size_bytes' => 1000,
        'asset_license_id' => 999_999,
    ]))->toThrow(QueryException::class);
});

test('tạo được media_asset khi có license, và đọc lại được license', function () {
    $license = AssetLicense::factory()->ccBy()->create();

    $media = MediaAsset::create([
        'type' => 'image',
        'disk' => 'public',
        'path' => 'words/cat.webp',
        'mime' => 'image/webp',
        'size_bytes' => 1000,
        'asset_license_id' => $license->id,
    ]);

    expect($media->license->is($license))->toBeTrue()
        ->and($media->license->license)->toBe(LicenseType::CcBy)
        ->and($media->license->attribution_required)->toBeTrue();
});

test('factory media luôn kèm license', function () {
    $media = MediaAsset::factory()->create();

    expect($media->asset_license_id)->not->toBeNull()
        ->and($media->license)->toBeInstanceOf(AssetLicense::class);
});

test('không xóa được license đang có media dùng', function () {
    $media = MediaAsset::factory()->create();

    expect(fn () => $media->license->delete())->toThrow(QueryException::class);

    expect(AssetLicense::query()->count())->toBe(1);
});

test('danh sách giấy phép không có loại NC hoặc ND', function () {
    $values = array_map(fn (LicenseType $type) => $type->value, LicenseType::cases());

    foreach ($values as $value) {
        expect($value)->not->toContain('nc')->and($value)->not->toContain('nd');
    }
});
