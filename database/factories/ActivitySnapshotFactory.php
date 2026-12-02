<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Activity;
use App\Models\ActivitySnapshot;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ActivitySnapshot> */
class ActivitySnapshotFactory extends Factory
{
    public function definition(): array
    {
        return [
            'activity_id' => Activity::factory(),
            'version' => 1,
            'payload' => [
                'title' => 'Bài mẫu',
                'games' => ['N1', 'M1', 'M6'],
                'words' => [
                    ['id' => 1, 'headword' => 'cat', 'meaning_vi' => 'con mèo'],
                    ['id' => 2, 'headword' => 'dog', 'meaning_vi' => 'con chó'],
                ],
            ],
            'published_at' => now(),
        ];
    }
}
