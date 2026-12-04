<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use App\Models\AttemptAnswer;
use App\Support\Play\QuestionCatalog;

/**
 * Số liệu cho E4 (kết quả cả lớp) và file CSV. Chỉ dùng id nội bộ trong truy vấn; tên bé chỉ để hiện cho cô của lớp.
 *
 * Cách tính (docs/data-model.md mục 4):
 *  - "Lượt làm" = số lượt đã nộp được tính (xem CountedAttempts).
 *  - "Bé đã hoàn thành" = số bé có ít nhất một lượt đã nộp / số bé còn trong lớp.
 *  - "Điểm trung bình" = trung bình score/total của các lượt đã nộp; "Thời gian trung bình" = trung bình duration_sec.
 *  - "Tỷ lệ đúng theo từ" = đúng/tổng câu của từ đó (mọi trò, mọi lượt đã nộp).
 *  - Dòng của bé: lượt đã nộp MỚI NHẤT (bé chơi lại thì cô thấy lần gần nhất; E5 cho chọn lượt khác).
 */
class BuildAssignmentResults
{
    public function __construct(private readonly CountedAttempts $counted) {}

    /**
     * @return array{
     *     stats: array{attempts: int, completed: int, students: int, avgScorePercent: int|null, avgDurationSec: int|null},
     *     words: list<array{wordId: int, headword: string, percent: int, answers: int, low: bool}>,
     *     students: list<array{id: int, name: string, status: 'submitted'|'playing'|'not_started', score: int|null, total: int|null, durationSec: int|null, attemptsCount: int}>
     * }
     */
    public function handle(Assignment $assignment): array
    {
        $students = $assignment->classroom->students()
            ->whereNull('archived_at')
            ->orderBy('id')
            ->get(['id', 'display_name']);

        $counted = $this->counted->handle($assignment);
        $byStudent = $counted->groupBy('student_id');

        $inProgress = $assignment->attempts()
            ->whereNull('finished_at')
            ->whereIn('student_id', $students->modelKeys())
            ->pluck('student_id')
            ->flip();

        $rows = $students->map(function ($student) use ($byStudent, $inProgress): array {
            $mine = $byStudent->get($student->getKey());
            $latest = $mine?->last();

            return [
                'id' => $student->getKey(),
                'name' => $student->display_name,
                'status' => $latest !== null ? 'submitted' : ($inProgress->has($student->getKey()) ? 'playing' : 'not_started'),
                'score' => $latest?->score,
                'total' => $latest?->total,
                'durationSec' => $latest?->duration_sec,
                'attemptsCount' => $mine?->count() ?? 0,
            ];
        })->values()->all();

        $scored = $counted->filter(fn ($a): bool => (int) $a->total > 0);

        return [
            'stats' => [
                'attempts' => $counted->count(),
                'completed' => $byStudent->count(),
                'students' => $students->count(),
                'avgScorePercent' => $scored->isEmpty() ? null : (int) round($scored->avg(fn ($a): float => $a->score / $a->total * 100)),
                'avgDurationSec' => $counted->isEmpty() ? null : (int) round($counted->avg('duration_sec')),
            ],
            'words' => $this->words($assignment, $counted->modelKeys()),
            'students' => $rows,
        ];
    }

    /**
     * Tỷ lệ đúng theo từ, cao → thấp (như canvas); từ dưới ngưỡng `mimi.results.low_word_percent` bị tô đỏ.
     *
     * @param  list<int>  $attemptIds
     * @return list<array{wordId: int, headword: string, percent: int, answers: int, low: bool}>
     */
    private function words(Assignment $assignment, array $attemptIds): array
    {
        if ($attemptIds === []) {
            return [];
        }

        $headwords = [];
        foreach (QuestionCatalog::words($assignment->snapshot->payload) as $word) {
            $headwords[$word['id']] = $word['headword'];
        }

        $threshold = (int) config('mimi.results.low_word_percent');

        $rows = AttemptAnswer::query()
            ->whereIn('attempt_id', $attemptIds)
            ->whereNotNull('word_id')
            ->selectRaw('word_id, count(*) as answers, sum(case when is_correct then 1 else 0 end) as correct')
            ->groupBy('word_id')
            ->get();

        $words = [];
        foreach ($rows as $row) {
            $wordId = (int) $row->word_id;
            if (! isset($headwords[$wordId])) {
                continue;
            }
            $percent = (int) round((int) $row->correct / max(1, (int) $row->answers) * 100);
            $words[] = [
                'wordId' => $wordId,
                'headword' => $headwords[$wordId],
                'percent' => $percent,
                'answers' => (int) $row->answers,
                'low' => $percent < $threshold,
            ];
        }

        usort($words, fn (array $a, array $b): int => [$b['percent'], $a['headword']] <=> [$a['percent'], $b['headword']]);

        return $words;
    }
}
