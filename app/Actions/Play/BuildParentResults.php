<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Models\Assignment;
use App\Models\Attempt;
use App\Support\Play\QuestionCatalog;

/**
 * Kết quả một lượt chơi cho phụ huynh (F9): "7/8 từ đúng · 3:40" và các từ con nên ôn thêm.
 * "Đúng" tính theo lần chạm đầu tiên (xem RecordAttempt). Không có tên bé trong kết quả: máy phụ huynh đã biết tên con.
 */
class BuildParentResults
{
    /**
     * @return array{score: int, total: int, durationSec: int, review: list<array{wordId: int, headword: string, ipa: string, meaningVi: string, imageUrl: string|null}>}|null
     *                                                                                                                                                                         null khi chưa có lượt đã nộp với khóa này (máy bé còn đang gửi)
     */
    public function handle(Assignment $assignment, string $key): ?array
    {
        $attempt = Attempt::query()
            ->where('assignment_id', $assignment->id)
            ->where('idempotency_key', $key)
            ->whereNotNull('finished_at')
            ->first();
        if ($attempt === null) {
            return null;
        }

        $words = [];
        foreach (QuestionCatalog::words($assignment->snapshot->payload) as $word) {
            $words[$word['id']] = $word;
        }

        // Mỗi từ chỉ một dòng "cần ôn" dù sai ở nhiều trò; giữ thứ tự bé gặp.
        $review = [];
        $wrongWordIds = $attempt->answers()->where('is_correct', false)->whereNotNull('word_id')->orderBy('id')->pluck('word_id');
        foreach ($wrongWordIds as $wordId) {
            $word = $words[(int) $wordId] ?? null;
            if ($word === null || isset($review[$word['id']])) {
                continue;
            }
            $review[$word['id']] = [
                'wordId' => $word['id'],
                'headword' => $word['headword'],
                'ipa' => $word['ipa'],
                'meaningVi' => $word['meaning_vi'],
                'imageUrl' => $word['image_url'],
            ];
        }

        return $this->shape($attempt, array_values($review));
    }

    /**
     * @param  list<array{wordId: int, headword: string, ipa: string, meaningVi: string, imageUrl: string|null}>  $review
     * @return array{score: int, total: int, durationSec: int, review: list<array{wordId: int, headword: string, ipa: string, meaningVi: string, imageUrl: string|null}>}
     */
    private function shape(Attempt $attempt, array $review): array
    {
        return [
            'score' => (int) $attempt->score,
            'total' => (int) $attempt->total,
            'durationSec' => (int) $attempt->duration_sec,
            'review' => $review,
        ];
    }
}
