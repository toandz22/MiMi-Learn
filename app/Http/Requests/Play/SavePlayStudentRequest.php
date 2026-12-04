<?php

declare(strict_types=1);

namespace App\Http\Requests\Play;

use Illuminate\Foundation\Http\FormRequest;

/** Phụ huynh chọn tên bé ở F1: chỉ gửi id nội bộ của bé trong danh sách lớp, không nhập tên tự do. */
class SavePlayStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['student_id' => ['required', 'integer', 'min:1']];
    }
}
