<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Models\Activity;
use App\Models\Word;
use App\Support\Activities\ActivitySettings;
use App\Support\Activities\GameCatalog;

/**
 * Nội dung bài dạng JSON cố định: dùng cho xem thử (D7) và cho bản chụp lúc xuất bản (activity_snapshots.payload).
 * Cùng một hàm cho cả hai nên xem thử luôn đúng như bản sẽ giao. Khuôn payload do `App\Support\Play\QuestionCatalog`
 * đọc: title, games, settings, words[{id, headword, ipa, meaning_vi, image_url}]; các khóa còn lại (voice, style)
 * để màn chơi và P1.10/P1.11 dùng.
 *
 * Không chứa đáp án gửi cho bé: đáp án suy ra từ payload ở máy chủ (QuestionCatalog), nguyên tắc ở docs/data-model.md.
 */
class BuildActivityPayload
{
    /**
     * @return array<string, mixed>
     */
    public function handle(Activity $activity): array
    {
        $activity->loadMissing('words.media.license');
        $words = $activity->words;

        return [
            'title' => $activity->title,
            'age_band' => $activity->age_band?->value,
            'games' => GameCatalog::playable($words, $activity->default_accent, $activity->games),
            'settings' => ActivitySettings::normalize($activity->game_settings),
            'voice' => [
                'accent' => $activity->default_accent->value,
                'gender' => $activity->voice_gender->value,
                'rate' => $activity->speech_rate->value,
            ],
            'visual_style' => $activity->visual_style,
            'allowed_styles' => array_values($activity->allowed_styles ?? [$activity->visual_style]),
            'kid_can_pick_style' => $activity->kid_can_pick_style,
            'words' => $words->map(fn (Word $word): array => [
                'id' => $word->getKey(),
                'headword' => $word->headword,
                'ipa' => (string) $word->ipa_gb,
                'meaning_vi' => $word->meaning_vi,
                // Hình chỉ dùng khi giấy phép rõ ràng (nguyên tắc 3). Cỡ 400px cho nhẹ trên 4G.
                'image_url' => $word->publicImage()?->variantUrl(400),
            ])->values()->all(),
        ];
    }
}
