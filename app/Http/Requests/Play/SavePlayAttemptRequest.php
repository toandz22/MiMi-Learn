<?php

declare(strict_types=1);

namespace App\Http\Requests\Play;

use App\Support\Play\QuestionCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Máy bé gửi toàn bộ trạng thái lượt chơi (idempotent, xem RecordAttempt). Không ai đăng nhập ở đây:
 * link lớp (token) là thứ duy nhất bảo vệ, nên mọi thứ khác đều phải validate chặt.
 */
class SavePlayAttemptRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** Khóa lượt chơi nằm ở URL; đưa vào dữ liệu để validate cùng chỗ. */
    protected function prepareForValidation(): void
    {
        $this->merge(['idempotency_key' => $this->route('key')]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{16,64}$/'],
            'student_id' => ['required', 'integer', 'min:1'],
            'duration_sec' => ['nullable', 'integer', 'min:0', 'max:86400'],
            'finished' => ['sometimes', 'boolean'],
            'answers' => ['required', 'array', 'min:1', 'max:400'],
            'answers.*.game' => ['required', 'string', Rule::in(QuestionCatalog::SUPPORTED_GAMES)],
            'answers.*.word_id' => ['required', 'integer', 'min:1'],
            'answers.*.choices' => ['required', 'array', 'min:1', 'max:50'],
            'answers.*.choices.*' => ['required', 'integer', 'min:0'], // M6 dùng 0 = Sai
        ];
    }
}
