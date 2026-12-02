<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\LicenseType;
use App\Models\AssetLicense;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AssetLicense> */
class AssetLicenseFactory extends Factory
{
    /** Giấy phép mẫu: tự tạo trong hệ thống, không cần ghi nguồn. Dữ liệu giả. */
    public function definition(): array
    {
        return [
            'license' => LicenseType::SelfMade,
            'author' => 'Mimi Learn (dữ liệu mẫu)',
            'source' => 'Mimi Learn',
            'source_url' => null,
            'attribution_required' => false,
            'attribution_text' => null,
            'checked_at' => now(),
        ];
    }

    /** Giấy phép CC BY: bắt buộc ghi nguồn. */
    public function ccBy(): static
    {
        return $this->state(fn () => [
            'license' => LicenseType::CcBy,
            'author' => fake()->name(),
            'source' => 'Thư viện mẫu',
            'source_url' => 'https://example.com/photo/'.fake()->numberBetween(1, 9999),
            'attribution_required' => true,
            'attribution_text' => 'Ảnh mẫu, CC BY.',
        ]);
    }
}
