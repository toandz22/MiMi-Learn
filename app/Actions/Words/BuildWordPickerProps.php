<?php

declare(strict_types=1);

namespace App\Actions\Words;

use App\Models\User;
use App\Models\Word;
use App\Support\Words\WordFilterOptions;
use App\Support\Words\WordPresenter;

/**
 * Props của bộ chọn từ (component `WordPicker`): danh sách có phân trang, bộ lọc, lựa chọn lọc, giọng nghe thử.
 * Dùng chung cho C1 (`/words`) và bước chọn từ của trình tạo bài (`/activities/new/words`).
 */
class BuildWordPickerProps
{
    public function __construct(private readonly ListWords $listWords, private readonly WordPresenter $presenter) {}

    /**
     * @param  array<string, mixed>  $filters  đã qua ListWordsRequest
     * @return array<string, mixed>
     */
    public function handle(User $user, array $filters): array
    {
        $words = ($this->listWords)($user, $filters);

        return [
            'words' => [
                'data' => $words->getCollection()->map(fn (Word $word): array => $this->presenter->card($word, $user))->values(),
                'meta' => [
                    'current_page' => $words->currentPage(),
                    'last_page' => $words->lastPage(),
                    'per_page' => $words->perPage(),
                    'total' => $words->total(),
                ],
            ],
            'filters' => [
                'q' => (string) ($filters['q'] ?? ''),
                'topic' => (string) ($filters['topic'] ?? ''),
                'age' => (string) ($filters['age'] ?? ''),
                'unit' => (string) ($filters['unit'] ?? ''),
                'source' => (string) ($filters['source'] ?? 'all'),
            ],
            'options' => [
                'topics' => WordFilterOptions::topics(),
                'units' => WordFilterOptions::units($user),
                'ages' => WordFilterOptions::ages(),
            ],
            // Giọng nghe mặc định cho thẻ từ: giọng mặc định của cô (cài ở H1), Anh–Anh nếu chưa chọn.
            'defaultAccent' => $user->default_accent?->value ?? 'en-GB',
        ];
    }
}
