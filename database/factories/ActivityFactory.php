<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\Accent;
use App\Enums\ActivityOrigin;
use App\Enums\ActivityStatus;
use App\Enums\AgeBand;
use App\Enums\SpeechRate;
use App\Enums\VoiceGender;
use App\Models\Activity;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Activity> */
class ActivityFactory extends Factory
{
    public function definition(): array
    {
        return [
            'owner_id' => User::factory(),
            'title' => 'Bài mẫu '.fake()->numberBetween(1, 99),
            'age_band' => AgeBand::Age5To7,
            'status' => ActivityStatus::Draft,
            'origin' => ActivityOrigin::Manual,
            'games' => ['N1', 'M1', 'M6'],
            'default_accent' => Accent::BritishEnglish,
            'voice_gender' => VoiceGender::Female,
            'speech_rate' => SpeechRate::Slow,
            'game_settings' => ['shuffle_questions' => true, 'sound' => true],
            'visual_style' => 'mimi',
            'allowed_styles' => ['mimi'],
            'kid_can_pick_style' => false,
            'source_activity_id' => null,
            'is_public' => false,
        ];
    }
}
