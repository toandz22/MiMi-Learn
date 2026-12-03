<?php

declare(strict_types=1);

namespace App\Http\Requests\Play;

use Illuminate\Foundation\Http\FormRequest;

/** Bé chọn style ở F3b. Không ai đăng nhập: token trong link lớp bảo vệ, phần còn lại validate chặt ở SaveStudentStyle. */
class SavePlayStyleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'integer', 'min:1'],
            'style' => ['required', 'string', 'max:30'],
        ];
    }
}
