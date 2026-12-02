<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\LicenseType;
use Database\Factories\AssetLicenseFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Nguyên tắc 3: giấy phép của ảnh/âm thanh (tác giả, nguồn, loại, URL, ghi nguồn). */
class AssetLicense extends Model
{
    /** @use HasFactory<AssetLicenseFactory> */
    use HasFactory;

    protected $fillable = [
        'license',
        'author',
        'source',
        'source_url',
        'attribution_required',
        'attribution_text',
        'checked_at',
    ];

    protected function casts(): array
    {
        return [
            'license' => LicenseType::class,
            'attribution_required' => 'boolean',
            'checked_at' => 'datetime',
        ];
    }

    /** @return HasMany<MediaAsset, $this> */
    public function mediaAssets(): HasMany
    {
        return $this->hasMany(MediaAsset::class);
    }
}
