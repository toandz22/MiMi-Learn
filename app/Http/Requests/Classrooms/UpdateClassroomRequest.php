<?php

declare(strict_types=1);

namespace App\Http\Requests\Classrooms;

use App\Enums\AgeBand;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/** B3: sửa tên lớp và nhóm tuổi. */
class UpdateClassroomRequest extends FormRequest
{
    /** Kiểm quyền TRƯỚC validate: lớp của cô khác trả 404, không lộ lỗi validate. */
    public function authorize(): bool
    {
        Gate::authorize('update', $this->route('classroom'));

        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'age_band' => ['required', Rule::enum(AgeBand::class)],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return __('classes.attributes');
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'age_band.required' => __('classes.age_band_required'),
            'age_band.enum' => __('classes.age_band_required'),
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['name' => is_string($this->name) ? trim($this->name) : $this->name]);
    }
}
