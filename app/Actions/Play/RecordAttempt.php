<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Enums\PlayMode;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Student;
use App\Models\Word;
use App\Support\Play\QuestionCatalog;
use Illuminate\Database\QueryException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;

/**
 * Ghi (hoặc cập nhật) một lượt chơi từ máy bé. Máy bé gửi TOÀN BỘ trạng thái hiện có mỗi lần,
 * nên việc gửi lại sau khi mất mạng hay gửi trùng luôn cho cùng một kết quả (idempotent):
 *  - lượt chơi nhận diện bằng `idempotency_key` (unique ở DB);
 *  - mỗi câu (trò + từ) chỉ có một dòng `attempt_answers` (unique ở DB), gửi lại thì ghi đè;
 *  - lượt đã nộp (finished_at) thì không đổi nữa.
 *
 * CHẤM ĐÚNG/SAI Ở ĐÂY, từ bản chụp bài; không tin cờ "đúng" nào từ máy bé gửi lên.
 * Với câu có nhiều lần chạm: `chosen` = ô chạm ĐẦU TIÊN, `is_correct` = ô đầu tiên có đúng không,
 * `tries` = số lần chạm. [Suy ra] vì bé được thử lại không giới hạn, "đúng" của E4/F9 chỉ có
 * nghĩa nếu tính lần đầu; ô đầu tiên cũng là thứ cô cần thấy ở E5 ("Bé chọn: bird").
 */
class RecordAttempt
{
    /**
     * @param  array{
     *     student_id: int,
     *     idempotency_key: string,
     *     duration_sec?: int|null,
     *     finished?: bool,
     *     answers: list<array{game: string, word_id: int, choices: list<int>}>
     * }  $data
     */
    public function handle(Assignment $assignment, array $data): Attempt
    {
        $student = Student::query()
            ->whereKey($data['student_id'])
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->first();
        abort_if($student === null, 422, 'Bé không thuộc lớp này.');

        $snapshot = $assignment->snapshot;
        $payload = $snapshot->payload;
        $validQuestions = array_column(QuestionCatalog::questions($payload), 'id');
        $validWordIds = array_column(QuestionCatalog::words($payload), 'id');

        $graded = $this->grade($data['answers'], $validQuestions, $validWordIds);

        // Từ đã bị xóa khỏi ngân hàng sau khi bài được giao: không có khóa ngoại để ghi, bỏ qua câu đó
        // (nên ẩn từ thay vì xóa, xem docs/schema.md). Không bắt bé nộp lại câu không còn lưu được.
        $existingWordIds = Word::query()->whereIn('id', $validWordIds)->pluck('id')->all();
        $graded = array_values(array_filter($graded, fn (array $row): bool => in_array($row['word_id'], $existingWordIds, true)));
        $required = array_values(array_filter(
            QuestionCatalog::questions($payload),
            fn (array $question): bool => in_array($question['word_id'], $existingWordIds, true),
        ));

        return DB::transaction(function () use ($assignment, $student, $data, $graded, $required, $validQuestions): Attempt {
            $attempt = $this->findOrCreate($assignment, $student, $data['idempotency_key']);

            // Lượt đã nộp: trả lại nguyên trạng, không ghi đè (chống gửi lại làm đổi kết quả).
            if ($attempt->finished_at !== null) {
                return $attempt;
            }

            foreach ($graded as $row) {
                $attempt->answers()->updateOrCreate(
                    ['game_code' => $row['game'], 'word_id' => $row['word_id']],
                    ['chosen' => (string) $row['chosen'], 'is_correct' => $row['is_correct'], 'tries' => $row['tries']],
                );
            }

            if ((bool) ($data['finished'] ?? false)) {
                $this->finish($attempt, array_column($required, 'id'), count($validQuestions), (int) ($data['duration_sec'] ?? 0));
            }

            return $attempt;
        });
    }

    /**
     * @param  list<array{game: string, word_id: int, choices: list<int>}>  $answers
     * @param  list<string>  $validQuestions
     * @param  list<int>  $validWordIds
     * @return list<array{game: string, word_id: int, chosen: int, is_correct: bool, tries: int}>
     */
    private function grade(array $answers, array $validQuestions, array $validWordIds): array
    {
        $graded = [];

        foreach ($answers as $answer) {
            $questionId = QuestionCatalog::questionId($answer['game'], $answer['word_id']);
            // Câu không có trong bản chụp, hoặc ô chọn không phải một từ của bài: gói bị sửa hoặc sai bản.
            abort_unless(in_array($questionId, $validQuestions, true), 422, 'Câu hỏi không có trong bài.');
            foreach ($answer['choices'] as $choice) {
                abort_unless(in_array($choice, $validWordIds, true), 422, 'Lựa chọn không có trong bài.');
            }

            // Đáp án đúng của N1 là chính từ của câu hỏi.
            $graded[$questionId] = [
                'game' => $answer['game'],
                'word_id' => $answer['word_id'],
                'chosen' => $answer['choices'][0],
                'is_correct' => $answer['choices'][0] === $answer['word_id'],
                'tries' => min(count($answer['choices']), 255),
            ];
        }

        return array_values($graded);
    }

    private function findOrCreate(Assignment $assignment, Student $student, string $key): Attempt
    {
        $existing = Attempt::query()->where('idempotency_key', $key)->lockForUpdate()->first();

        if ($existing === null) {
            try {
                return Attempt::query()->create([
                    'assignment_id' => $assignment->id,
                    'activity_snapshot_id' => $assignment->activity_snapshot_id,
                    'student_id' => $student->id,
                    'play_mode' => PlayMode::ParentLink,
                    'started_at' => now(),
                    'idempotency_key' => $key,
                ]);
            } catch (QueryException) {
                // Hai yêu cầu cùng khóa tới sát nhau: yêu cầu kia vừa tạo xong, lấy lại dòng đó.
                $existing = Attempt::query()->where('idempotency_key', $key)->firstOrFail();
            }
        }

        // Khóa trùng nhưng của bé/bài khác: không bao giờ ghi vào lượt của người khác.
        if ($existing->assignment_id !== $assignment->id || $existing->student_id !== $student->id) {
            throw new HttpResponseException(response()->json(['message' => 'Khóa lượt chơi đã được dùng.'], 409));
        }

        return $existing;
    }

    /**
     * Nộp lượt: phải đủ MỌI câu của bài (gửi đủ trạng thái thì máy bé luôn đủ).
     *
     * @param  list<string>  $required  các câu còn lưu được; bắt buộc đã có kết quả
     */
    private function finish(Attempt $attempt, array $required, int $total, int $durationSec): void
    {
        $answers = $attempt->answers()->get();
        $answered = $answers->map(fn ($a): string => QuestionCatalog::questionId($a->game_code, (int) $a->word_id))->all();

        abort_if(array_diff($required, $answered) !== [], 422, 'Chưa đủ câu để nộp bài.');

        $attempt->forceFill([
            'finished_at' => now(),
            'score' => $answers->where('is_correct', true)->count(),
            'total' => $total,
            // Thời gian do máy bé đo (không tính lúc mất mạng); chặn giá trị vô lý.
            'duration_sec' => max(0, min($durationSec, 86400)),
        ])->save();
    }
}
