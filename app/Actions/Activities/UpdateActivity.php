<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Enums\Accent;
use App\Enums\SpeechRate;
use App\Enums\VisualStyle;
use App\Enums\VoiceGender;
use App\Models\Activity;
use App\Support\Activities\ActivitySettings;
use App\Support\Activities\GameCatalog;

/**
 * Lưu nháp tự động ở D6 (thanh bước và các khối). Máy khách gửi trạng thái đầy đủ của phần nó sửa; máy chủ chuẩn hóa:
 * chuỗi trò theo thứ tự học và chỉ giữ trò còn hợp bài; style mặc định luôn nằm trong tập style bé được chọn;
 * tắt "Cho bé tự chọn style" thì mọi bé chơi style mặc định.
 */
class UpdateActivity
{
    /**
     * @param  array<string, mixed>  $data  đã qua UpdateActivityRequest
     */
    public function handle(Activity $activity, array $data): Activity
    {
        $activity->loadMissing('words.media.license');
        $changes = [];

        if (array_key_exists('title', $data)) {
            $changes['title'] = trim((string) $data['title']);
        }

        $accent = isset($data['voice']['accent']) ? Accent::from($data['voice']['accent']) : $activity->default_accent;
        if (isset($data['voice'])) {
            $changes['default_accent'] = $accent;
            $changes['voice_gender'] = VoiceGender::from($data['voice']['gender']);
            $changes['speech_rate'] = SpeechRate::from($data['voice']['rate']);
        }

        if (array_key_exists('games', $data)) {
            $changes['games'] = GameCatalog::playable($activity->words, $accent, (array) $data['games']);
        }

        if (isset($data['settings'])) {
            $changes['game_settings'] = ActivitySettings::normalize($data['settings']);
        }

        if (isset($data['visual_style']) || isset($data['allowed_styles']) || isset($data['kid_can_pick_style'])) {
            $default = VisualStyle::tryFrom((string) ($data['visual_style'] ?? $activity->visual_style))?->value ?? VisualStyle::DEFAULT->value;
            $pick = (bool) ($data['kid_can_pick_style'] ?? $activity->kid_can_pick_style);
            $allowed = $pick
                ? array_values(array_intersect(VisualStyle::values(), [...(array) ($data['allowed_styles'] ?? $activity->allowed_styles ?? []), $default]))
                : [$default];

            $changes['visual_style'] = $default;
            $changes['allowed_styles'] = $allowed;
            $changes['kid_can_pick_style'] = $pick;
        }

        $activity->forceFill($changes)->save();

        return $activity;
    }
}
