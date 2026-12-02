<?php

declare(strict_types=1);

namespace App\Http\Requests\Classrooms;

use App\Enums\AgeBand;
use App\Rules\StudentRoster;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** B4: tạo lớp và thêm bé. */
class StoreClassroomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'age_band' => ['required', Rule::enum(AgeBand::class)],
            // Rỗng cũng được: cô có thể tạo lớp trước rồi thêm bé sau.
            'students' => ['nullable', 'string', 'max:5000', new StudentRoster],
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
