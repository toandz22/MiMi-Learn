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

    /** Loại giấy phép buộc phải ghi nguồn và tác giả khi hiển thị. */
    public function requiresAttribution(): bool
    {
        return in_array($this->license, [LicenseType::CcBy, LicenseType::CcBySa], true);
    }

    /**
     * Giấy phép "rõ ràng" là điều kiện để công khai hình (màn I3, nguyên tắc 3).
     * Trả về danh sách mã lỗi (khóa trong lang/vi/admin.php, nhóm `license_problem`); rỗng = rõ ràng.
     *
     *  - Mọi loại có nguồn truy lại được, trừ "tự tạo" (tự tạo thì cần ghi tác giả).
     *  - CC BY và CC BY-SA cần cả tác giả lẫn đường dẫn nguồn, và phải bật ghi nguồn.
     *
     * @return list<string>
     */
    public function clarityProblems(): array
    {
        $problems = [];

        if ($this->license === LicenseType::SelfMade) {
            if (blank($this->author)) {
                $problems[] = 'missing_author';
            }

            return $problems;
        }

        if (blank($this->source_url)) {
            $problems[] = 'missing_source_url';
        }

        if ($this->requiresAttribution()) {
            if (blank($this->author)) {
                $problems[] = 'missing_author';
            }
            if (! $this->attribution_required) {
                $problems[] = 'attribution_not_enabled';
            }
        }

        return $problems;
    }

    /** @return HasMany<MediaAsset, $this> */
    public function mediaAssets(): HasMany
    {
        return $this->hasMany(MediaAsset::class);
    }
}
