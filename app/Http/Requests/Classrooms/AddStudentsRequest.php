<?php

declare(strict_types=1);

namespace App\Http\Requests\Classrooms;

use App\Rules\StudentRoster;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/** B3/B4: thêm bé vào lớp đã có. */
class AddStudentsRequest extends FormRequest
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
        $existing = $this->route('classroom')->students()->count();

        return [
            'students' => ['required', 'string', 'max:5000', new StudentRoster($existing)],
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
        return ['students.required' => __('classes.roster.empty')];
    }
}
