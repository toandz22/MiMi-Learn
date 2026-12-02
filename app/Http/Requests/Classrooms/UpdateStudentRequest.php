<?php

declare(strict_types=1);

namespace App\Http\Requests\Classrooms;

use App\Actions\Classrooms\StudentName;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/** B3: sửa tên gọi của bé. Chỉ tên gọi, đúng quy tắc như lúc thêm. */
class UpdateStudentRequest extends FormRequest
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
            'display_name' => [
                'required',
                'string',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $problem = StudentName::problem((string) $value);

                    if ($problem !== null) {
                        $fail(__('classes.student_name.'.$problem, ['max' => StudentName::MAX_LENGTH]));
                    }
                },
            ],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return __('classes.attributes');
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['display_name' => StudentName::clean((string) $this->input('display_name', ''))]);
    }
}
