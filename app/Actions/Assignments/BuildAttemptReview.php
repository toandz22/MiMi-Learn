<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Student;
use App\Support\Play\QuestionCatalog;
use Carbon\CarbonInterface;

/**
 * E5: từng câu của một bé trong một lượt chơi ("Bé chọn: bird — Sai, đáp án là fish").
 * Đáp án đúng lấy từ bản chụp bài và CHỈ đi tới trang của cô (policy ở controller); máy bé không bao giờ nhận.
 */
class BuildAttemptReview
{
    public function __construct(private readonly CountedAttempts $counted) {}

    /**
     * @return array{
     *     student: array{id: int, name: string},
     *     attempts: list<array{id: int, number: int, score: int|null, total: int|null, finishedAt: string|null}>,
     *     current: array{id: int, number: int, score: int|null, total: int|null, durationSec: int|null, playMode: string, answers: list<array{key: string, wordId: int, headword: string, imageUrl: string|null, game: string, chosen: string, correct: bool, correctAnswer: string}>}
     * }|null null khi bé chưa có lượt nào đã nộp (hoặc lượt đòi xem không phải của bé)
     */
    public function handle(Assignment $assignment, Student $student, ?int $attemptId): ?array
    {
        $mine = $this->counted->handle($assignment)->where('student_id', $student->getKey())->values();
        if ($mine->isEmpty()) {
            return null;
        }

        // Mặc định: lượt mới nhất (khớp với dòng của bé ở E4).
        $current = $attemptId === null ? $mine->last() : $mine->firstWhere('id', $attemptId);
        if ($current === null) {
            return null;
        }
        $number = $mine->search(fn (Attempt $a): bool => $a->getKey() === $current->getKey()) + 1;

        return [
            'student' => ['id' => $student->getKey(), 'name' => $student->display_name],
            'attempts' => $mine->map(fn (Attempt $a, int $i): array => [
                'id' => $a->getKey(),
                'number' => $i + 1,
                'score' => $a->score,
                'total' => $a->total,
                'finishedAt' => $a->finished_at instanceof CarbonInterface ? $a->finished_at->toIso8601String() : null,
            ])->all(),
            'current' => [
                'id' => $current->getKey(),
                'number' => $number,
                'score' => $current->score,
                'total' => $current->total,
                'durationSec' => $current->duration_sec,
                'playMode' => $current->play_mode->value,
                'answers' => $this->answers($assignment, $current),
            ],
        ];
    }

    /**
     * @return list<array{key: string, wordId: int, headword: string, imageUrl: string|null, game: string, chosen: string, correct: bool, correctAnswer: string}>
     */
    private function answers(Assignment $assignment, Attempt $attempt): array
    {
        $payload = $assignment->snapshot->payload;
        $words = [];
        foreach (QuestionCatalog::words($payload) as $word) {
            $words[$word['id']] = $word;
        }

        // Thứ tự câu như bài (trò theo thứ tự bài, từ theo thứ tự từ), không theo thứ tự bé gửi.
        $order = [];
        foreach (QuestionCatalog::answerKeys($payload) as $i => $key) {
            $order[QuestionCatalog::questionId($key['game'], $key['word_id'])] = $i;
        }

        $rows = [];
        foreach ($attempt->answers()->whereNotNull('word_id')->get() as $answer) {
            $word = $words[(int) $answer->word_id] ?? null;
            if ($word === null) {
                continue;
            }
            $questionId = QuestionCatalog::questionId($answer->game_code, $word['id']);
            $rows[] = [
                'sort' => $order[$questionId] ?? PHP_INT_MAX,
                'row' => [
                    'key' => $questionId,
                    'wordId' => $word['id'],
                    'headword' => $word['headword'],
                    'imageUrl' => $word['image_url'],
                    'game' => $answer->game_code,
                    'chosen' => $this->label($payload, $words, $answer->game_code, $word['id'], is_numeric($answer->chosen) ? (int) $answer->chosen : null),
                    'correct' => $answer->is_correct,
                    'correctAnswer' => $this->label($payload, $words, $answer->game_code, $word['id'], QuestionCatalog::correctChoice($payload, $answer->game_code, $word['id'])),
                ],
            ];
        }

        usort($rows, fn (array $a, array $b): int => $a['sort'] <=> $b['sort']);

        return array_column($rows, 'row');
    }

    /**
     * Chữ của một lựa chọn: N1, M1 = từ tiếng Anh của ô đã chạm; L1 = nghĩa tiếng Việt; M6 = Đúng/Sai.
     *
     * @param  array<string, mixed>  $payload
     * @param  array<int, array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>  $words
     */
    private function label(array $payload, array $words, string $game, int $wordId, ?int $choice): string
    {
        if ($choice === null) {
            return '—';
        }

        return match ($game) {
            'M6' => $choice === QuestionCatalog::M6_TRUE ? __('assignments.results.true') : __('assignments.results.false'),
            'L1' => $words[$choice]['meaning_vi'] ?? '—',
            default => $words[$choice]['headword'] ?? '—',
        };
    }
}
