<?php

declare(strict_types=1);

namespace App\Http\Requests\Onboarding;

use App\Enums\AgeBand;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** A5 bước 1: nhóm tuổi cô dạy (chọn nhiều, ít nhất một). */
class SaveAgeBandsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'age_bands' => ['required', 'array', 'min:1'],
            'age_bands.*' => ['required', 'string', Rule::enum(AgeBand::class)],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'age_bands.required' => __('onboarding.age_bands_required'),
            'age_bands.min' => __('onboarding.age_bands_required'),
            'age_bands.*.enum' => __('onboarding.age_bands_required'),
        ];
    }
}
