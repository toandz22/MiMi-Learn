<?php

declare(strict_types=1);

namespace App\Http\Requests\Activities;

use Illuminate\Foundation\Http\FormRequest;

/** D1: tạo bài nháp từ các từ cô đã chọn (cũng dùng khi đổi bộ từ của bài có sẵn). */
class StoreActivityRequest extends FormRequest
{
    /** Chặn gói quá lớn; bài thật sự dùng vài chục từ. */
    public const MAX_WORDS = 100;

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'word_ids' => ['required', 'array', 'min:1', 'max:'.self::MAX_WORDS],
            'word_ids.*' => ['integer', 'min:1', 'distinct'],
        ];
    }

    public function messages(): array
    {
        return [
            'word_ids.required' => __('activities.errors.no_words'),
            'word_ids.min' => __('activities.errors.no_words'),
            'word_ids.max' => __('activities.errors.too_many_words', ['max' => self::MAX_WORDS]),
        ];
    }

    /** @return list<int> */
    public function wordIds(): array
    {
        return array_map('intval', $this->validated('word_ids'));
    }
}
