<?php

declare(strict_types=1);

namespace App\Http\Requests\Activities;

use App\Enums\Accent;
use App\Enums\SpeechRate;
use App\Enums\VisualStyle;
use App\Enums\VoiceGender;
use App\Support\Activities\ActivitySettings;
use App\Support\Activities\GameCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Lưu nháp tự động ở D6: mọi trường đều tùy chọn, chỉ gửi phần vừa đổi. */
class UpdateActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $rules = [
            'title' => ['sometimes', 'string', 'min:1', 'max:200'],
            'games' => ['sometimes', 'array', 'max:'.count(GameCatalog::ORDER)],
            'games.*' => ['string', Rule::in(GameCatalog::ORDER)],
            'settings' => ['sometimes', 'array'],
            'voice' => ['sometimes', 'array'],
            'voice.accent' => ['required_with:voice', Rule::enum(Accent::class)],
            'voice.gender' => ['required_with:voice', Rule::enum(VoiceGender::class)],
            'voice.rate' => ['required_with:voice', Rule::enum(SpeechRate::class)],
            'visual_style' => ['sometimes', Rule::enum(VisualStyle::class)],
            'allowed_styles' => ['sometimes', 'array', 'max:'.count(VisualStyle::cases())],
            'allowed_styles.*' => [Rule::enum(VisualStyle::class)],
            'kid_can_pick_style' => ['sometimes', 'boolean'],
        ];

        foreach (array_keys(ActivitySettings::DEFAULTS) as $key) {
            $rules["settings.$key"] = ['sometimes', 'boolean'];
        }

        return $rules;
    }

    public function attributes(): array
    {
        return [
            'title' => 'tên bài',
            'games' => 'trò chơi',
            'voice.accent' => 'giọng',
            'voice.gender' => 'kiểu giọng',
            'voice.rate' => 'tốc độ đọc',
            'visual_style' => 'style mặc định',
        ];
    }
}
