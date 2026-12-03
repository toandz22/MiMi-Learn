<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MediaType;
use Database\Factories\MediaAssetFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Storage;

/**
 * Ảnh hoặc âm thanh. Cột asset_license_id là NOT NULL ở DB nên không thể tạo media thiếu giấy phép.
 */
class MediaAsset extends Model
{
    /** @use HasFactory<MediaAssetFactory> */
    use HasFactory;

    protected $fillable = [
        'type',
        'disk',
        'path',
        'mime',
        'size_bytes',
        'width',
        'height',
        'duration_ms',
        'owner_id',
        'asset_license_id',
    ];

    protected function casts(): array
    {
        return [
            'type' => MediaType::class,
        ];
    }

    public function url(): string
    {
        return Storage::disk($this->disk)->url($this->path);
    }

    /**
     * Địa chỉ cỡ nhỏ (ảnh cô tải lên có thêm `_400`, `_200` cạnh bản chính, xem StoreWordImage).
     * Không có cỡ đó (ảnh seed, ảnh admin) thì trả về ảnh chính.
     */
    public function variantUrl(int $side): string
    {
        if ($this->mime === 'image/webp' && str_ends_with($this->path, '.webp')) {
            $variant = substr($this->path, 0, -5)."_{$side}.webp";

            if (Storage::disk($this->disk)->exists($variant)) {
                return Storage::disk($this->disk)->url($variant);
            }
        }

        return $this->url();
    }

    /** @return BelongsTo<AssetLicense, $this> */
    public function license(): BelongsTo
    {
        return $this->belongsTo(AssetLicense::class, 'asset_license_id');
    }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /** @return BelongsToMany<Word, $this> */
    public function words(): BelongsToMany
    {
        return $this->belongsToMany(Word::class, 'word_media')
            ->withPivot(['is_primary', 'locale', 'voice', 'speed', 'source'])
            ->withTimestamps();
    }
}
