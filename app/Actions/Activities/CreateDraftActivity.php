<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Enums\Accent;
use App\Enums\ActivityOrigin;
use App\Enums\ActivityStatus;
use App\Enums\AgeBand;
use App\Enums\SpeechRate;
use App\Enums\VisualStyle;
use App\Enums\VoiceGender;
use App\Models\Activity;
use App\Models\User;
use App\Support\Activities\ActivitySettings;
use App\Support\Activities\GameCatalog;
use Illuminate\Support\Facades\DB;

/**
 * D1: cô chọn từ xong thì tạo bài nháp (origin = manual, không AI). Giọng đọc lấy từ cài đặt tài khoản
 * (docs/screens D6: "mặc định lấy từ Cài đặt tài khoản"); nhóm tuổi lấy từ nhóm cô đã chọn lúc làm quen nếu chỉ có một.
 */
class CreateDraftActivity
{
    public function __construct(private readonly ResolveWords $resolve) {}

    /**
     * @param  list<int>  $wordIds
     */
    public function handle(User $teacher, array $wordIds, ?string $title = null): Activity
    {
        $words = $this->resolve->handle($teacher, $wordIds);
        $accent = $teacher->default_accent ?? Accent::BritishEnglish;

        return DB::transaction(function () use ($teacher, $words, $accent, $title): Activity {
            $activity = Activity::query()->create([
                'owner_id' => $teacher->getKey(),
                // [Suy ra] tên tạm theo ngày, cô đổi ở thanh bước.
                'title' => $title !== null && trim($title) !== '' ? trim($title) : __('activities.default_title', ['date' => now()->format('d/m')]),
                'age_band' => $this->ageBand($teacher),
                'status' => ActivityStatus::Draft,
                'origin' => ActivityOrigin::Manual,
                'games' => GameCatalog::suggested(collect($words), $accent),
                'default_accent' => $accent,
                'voice_gender' => $teacher->default_voice_gender ?? VoiceGender::Female,
                'speech_rate' => $teacher->default_speech_rate ?? SpeechRate::Slow,
                'game_settings' => ActivitySettings::DEFAULTS,
                'visual_style' => VisualStyle::DEFAULT->value,
                'allowed_styles' => [VisualStyle::DEFAULT->value],
                'kid_can_pick_style' => false,
            ]);

            $activity->words()->attach(collect($words)->values()->mapWithKeys(
                fn ($word, int $position): array => [$word->getKey() => ['position' => $position + 1]],
            )->all());

            return $activity;
        });
    }

    private function ageBand(User $teacher): ?AgeBand
    {
        $bands = (array) $teacher->preferred_age_bands;

        return count($bands) === 1 ? AgeBand::tryFrom((string) $bands[0]) : null;
    }
}
