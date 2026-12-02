<?php

declare(strict_types=1);

namespace App\Actions\Words;

use App\Models\User;
use App\Models\Word;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/**
 * Truy vấn ngân hàng từ cho một cô (C1). Chỉ trả từ cô được thấy (Word::visibleTo); các bộ lọc kết hợp bằng AND.
 * Dùng lại được ở bước chọn từ của trình tạo bài (P1.08).
 */
class ListWords
{
    public const PER_PAGE = 24;

    /**
     * @param  array{q?: ?string, topic?: ?int, age?: ?string, unit?: ?int, source?: ?string}  $filters
     * @return LengthAwarePaginator<int, Word>
     */
    public function __invoke(User $user, array $filters, int $perPage = self::PER_PAGE): LengthAwarePaginator
    {
        $query = Word::query()
            ->visibleTo($user)
            ->with(['topic', 'unit', 'media.license']);

        match ($filters['source'] ?? 'all') {
            'shared' => $query->whereNull('owner_id'),
            'mine' => $query->where('owner_id', $user->getKey()),
            default => null,
        };

        if (filled($filters['topic'] ?? null)) {
            $query->where('topic_id', (int) $filters['topic']);
        }

        if (filled($filters['unit'] ?? null)) {
            $query->where('unit_id', (int) $filters['unit']);
        }

        if (filled($filters['age'] ?? null)) {
            // age_bands là cột JSON ["2_4","5_7"]; một từ hợp nhiều nhóm tuổi.
            $query->whereJsonContains('age_bands', $filters['age']);
        }

        $this->search($query, trim((string) ($filters['q'] ?? '')));

        return $query
            ->orderBy('headword')
            ->orderBy('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Tìm theo từ tiếng Anh (cả chính tả Mỹ) hoặc nghĩa tiếng Việt. Ký tự đại diện của LIKE bị vô hiệu
     * để "100%" hay "a_b" chỉ khớp đúng chữ cô gõ.
     *
     * @param  Builder<Word>  $query
     */
    private function search(Builder $query, string $term): void
    {
        if ($term === '') {
            return;
        }

        // Dùng '!' làm ký tự thoát: chạy giống nhau trên MySQL và SQLite (SQLite không có ký tự thoát mặc định).
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $term).'%';

        $query->where(function (Builder $q) use ($like): void {
            $q->whereRaw("headword like ? escape '!'", [$like])
                ->orWhereRaw("spelling_us like ? escape '!'", [$like])
                ->orWhereRaw("meaning_vi like ? escape '!'", [$like]);
        });
    }
}
