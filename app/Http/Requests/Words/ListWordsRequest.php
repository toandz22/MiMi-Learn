<?php

declare(strict_types=1);

namespace App\Http\Requests\Words;

use App\Enums\AgeBand;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Bộ lọc của C1 (query string). Giá trị lạ bị từ chối thay vì bỏ qua âm thầm. */
class ListWordsRequest extends FormRequest
{
    public const SOURCES = ['all', 'shared', 'mine'];

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'topic' => ['nullable', 'integer', 'min:1'],
            'age' => ['nullable', Rule::enum(AgeBand::class)],
            'unit' => ['nullable', 'integer', 'min:1'],
            'source' => ['nullable', Rule::in(self::SOURCES)],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function attributes(): array
    {
        return [
            'q' => 'từ khóa tìm',
            'topic' => 'chủ đề',
            'age' => 'nhóm tuổi',
            'unit' => 'unit',
            'source' => 'nguồn từ',
        ];
    }
}
