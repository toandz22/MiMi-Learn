<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use Carbon\CarbonInterface;

/**
 * "Tin nhắn mẫu cho nhóm Zalo" (E2): tiếng Việt, có tên bài, thời lượng, hạn và link. Cô dán thẳng vào nhóm.
 * Chữ lấy từ `lang/vi/assignments.php` (nguyên văn canvas E2, có điền {tên bài}, {phút}, {ngày}, {link}).
 */
class BuildZaloMessage
{
    /** [Suy ra] Ước tính mỗi câu ~12 giây (nghe, chạm, nghe phản hồi); canvas ghi "khoảng 5 phút" cho bài 8 từ. */
    private const SECONDS_PER_QUESTION = 12;

    private const MIN_MINUTES = 3;

    public function handle(Assignment $assignment): string
    {
        $payload = $assignment->snapshot->payload;

        return __('assignments.zalo.message', [
            'title' => (string) ($payload['title'] ?? ''),
            'minutes' => $this->minutes($payload),
            'due' => $this->dueText($assignment),
            'link' => $assignment->playUrl(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function minutes(array $payload): int
    {
        $questions = count((array) ($payload['words'] ?? [])) * max(1, count((array) ($payload['games'] ?? [])));

        return max(self::MIN_MINUTES, (int) ceil($questions * self::SECONDS_PER_QUESTION / 60));
    }

    private function dueText(Assignment $assignment): string
    {
        $due = $assignment->due_at;

        return $due instanceof CarbonInterface
            ? $due->timezone((string) config('mimi.assignments.timezone'))->format('d/m/Y')
            : __('assignments.zalo.no_due');
    }
}
