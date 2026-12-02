<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\MediaType;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<MediaAsset> */
class MediaAssetFactory extends Factory
{
    /** Luôn kèm license (mỗi media một license), đúng nguyên tắc 3. */
    public function definition(): array
    {
        return [
            'type' => MediaType::Image,
            'disk' => 'public',
            'path' => 'placeholders/word.svg',
            'mime' => 'image/svg+xml',
            'size_bytes' => 600,
            'width' => 400,
            'height' => 400,
            'duration_ms' => null,
            'owner_id' => null,
            'asset_license_id' => AssetLicense::factory(),
        ];
    }

    public function audio(): static
    {
        return $this->state(fn () => [
            'type' => MediaType::Audio,
            'path' => 'placeholders/word.mp3',
            'mime' => 'audio/mpeg',
            'width' => null,
            'height' => null,
            'duration_ms' => 1200,
        ]);
    }
}
