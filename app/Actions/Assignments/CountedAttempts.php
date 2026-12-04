<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use App\Models\Attempt;
use Illuminate\Support\Collection;

/**
 * Những lượt chơi ĐÃ NỘP được tính vào kết quả của một bài giao (E4, E5, CSV). Chỉ lượt của bé còn trong lớp.
 *
 * Chống trùng lượt: một lượt chỉ có một dòng (`idempotency_key` unique, nộp lại không đổi gì, xem RecordAttempt).
 * [Suy ra] Khi cô KHÔNG cho bé chơi lại (`allow_replay = false`) mà phụ huynh vẫn mở link và chọn lại đúng bé đó
 * (một khóa lượt mới), chỉ lượt nộp ĐẦU TIÊN của bé được tính; các lượt sau bị bỏ qua khi tổng hợp.
 */
class CountedAttempts
{
    /**
     * @return Collection<int, Attempt> theo thứ tự nộp (cũ → mới)
     */
    public function handle(Assignment $assignment): Collection
    {
        $attempts = Attempt::query()
            ->where('assignment_id', $assignment->getKey())
            ->whereNotNull('finished_at')
            ->whereHas('student', fn ($q) => $q->whereNull('archived_at'))
            ->orderBy('finished_at')
            ->orderBy('id')
            ->get(['id', 'student_id', 'play_mode', 'started_at', 'finished_at', 'score', 'total', 'duration_sec']);

        if (! $assignment->allow_replay) {
            $attempts = $attempts->unique('student_id');
        }

        return $attempts->values();
    }
}
