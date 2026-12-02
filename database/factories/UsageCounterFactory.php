<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\UsageCounter;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<UsageCounter> */
class UsageCounterFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'period' => now()->format('Y-m'),
            'ai_runs' => 0,
            'tts_chars' => 0,
            'pdf_exports' => 0,
            'open_links' => 0,
            'upload_mb' => 0,
            'limits' => null,
        ];
    }
}
