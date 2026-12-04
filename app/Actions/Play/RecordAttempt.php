<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Actions\Events\RecordEvent;
use App\Enums\EventName;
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
 * `tries` = số lần chạm (M6 đúng = 1, sai = 0; M1 mỗi cặp một dòng). [Suy ra] vì bé được thử lại không giới hạn, "đúng" của E4/F9 chỉ có
 * nghĩa nếu tính lần đầu; ô đầu tiên cũng là thứ cô cần thấy ở E5 ("Bé chọn: bird").
 *
 * Đo lường (P1.15): `attempt_started` ghi MỘT lần khi lượt được tạo, `attempt_completed` ghi MỘT lần khi lượt chuyển sang đã nộp.
 * Gửi lại cùng khóa không ghi thêm gì. Ghi sau khi giao dịch xong để đo lường không bao giờ làm hỏng việc lưu kết quả.
 */
class RecordAttempt
{
    public function __construct(private readonly RecordEvent $events) {}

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
        $answerKeys = QuestionCatalog::answerKeys($payload);
        $validWordIds = array_column(QuestionCatalog::words($payload), 'id');

        $graded = $this->grade($payload, $data['answers'], $answerKeys, $validWordIds);

        // Từ đã bị xóa khỏi ngân hàng sau khi bài được giao: không có khóa ngoại để ghi, bỏ qua câu đó
        // (nên ẩn từ thay vì xóa, xem docs/schema.md). Không bắt bé nộp lại câu không còn lưu được.
        $existingWordIds = Word::query()->whereIn('id', $validWordIds)->pluck('id')->all();
        $graded = array_values(array_filter($graded, fn (array $row): bool => in_array($row['word_id'], $existingWordIds, true)));
        // Bắt buộc phải có kết quả: mọi (trò, từ) CÓ chấm điểm và còn lưu được. Trò không chấm (N2) không bắt buộc.
        $required = array_values(array_filter(
            $answerKeys,
            fn (array $key): bool => QuestionCatalog::isGraded($key['game']) && in_array($key['word_id'], $existingWordIds, true),
        ));
        $total = count(array_filter($answerKeys, fn (array $key): bool => QuestionCatalog::isGraded($key['game'])));

        $started = false;
        $completed = false;

        $attempt = DB::transaction(function () use ($assignment, $student, $data, $graded, $required, $total, &$started, &$completed): Attempt {
            $attempt = $this->findOrCreate($assignment, $student, $data['idempotency_key']);
            $started = $attempt->wasRecentlyCreated;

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
                $this->finish($attempt, $required, $total, (int) ($data['duration_sec'] ?? 0));
                $completed = true;
            }

            return $attempt;
        });

        if ($started) {
            $this->events->handle(EventName::AttemptStarted, $assignment, $student, $attempt);
        }
        if ($completed) {
            $this->events->handle(EventName::AttemptCompleted, $assignment, $student, $attempt, [
                'score' => $attempt->score,
                'total' => $attempt->total,
                'duration_sec' => $attempt->duration_sec,
            ]);
        }

        return $attempt;
    }

    /**
     * Chấm từng câu. Trò không chấm điểm (N2) vẫn được kiểm tra hợp lệ nhưng không sinh dòng kết quả.
     *
     * @param  array<string, mixed>  $payload
     * @param  list<array{game: string, word_id: int, choices: list<int>}>  $answers
     * @param  list<array{game: string, word_id: int}>  $answerKeys
     * @param  list<int>  $validWordIds
     * @return list<array{game: string, word_id: int, chosen: int, is_correct: bool, tries: int}>
     */
    private function grade(array $payload, array $answers, array $answerKeys, array $validWordIds): array
    {
        $validKeys = array_map(fn (array $key): string => QuestionCatalog::questionId($key['game'], $key['word_id']), $answerKeys);
        $graded = [];

        foreach ($answers as $answer) {
            $key = QuestionCatalog::questionId($answer['game'], $answer['word_id']);
            // Câu không có trong bản chụp, hoặc lựa chọn không hợp lệ với trò: gói bị sửa hoặc sai bản.
            abort_unless(in_array($key, $validKeys, true), 422, 'Câu hỏi không có trong bài.');
            foreach ($answer['choices'] as $choice) {
                abort_unless(QuestionCatalog::isValidChoice($answer['game'], $choice, $validWordIds), 422, 'Lựa chọn không có trong bài.');
            }

            $correct = QuestionCatalog::correctChoice($payload, $answer['game'], $answer['word_id']);
            if ($correct === null) {
                continue;
            }

            $graded[$key] = [
                'game' => $answer['game'],
                'word_id' => $answer['word_id'],
                'chosen' => $answer['choices'][0],
                'is_correct' => $answer['choices'][0] === $correct,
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
     * @param  list<array{game: string, word_id: int}>  $required  các câu chấm điểm còn lưu được; bắt buộc đã có kết quả
     */
    private function finish(Attempt $attempt, array $required, int $total, int $durationSec): void
    {
        $answers = $attempt->answers()->get();
        $answered = $answers->map(fn ($a): string => QuestionCatalog::questionId($a->game_code, (int) $a->word_id))->all();
        $needed = array_map(fn (array $key): string => QuestionCatalog::questionId($key['game'], $key['word_id']), $required);

        abort_if(array_diff($needed, $answered) !== [], 422, 'Chưa đủ câu để nộp bài.');

        $attempt->forceFill([
            'finished_at' => now(),
            'score' => $answers->where('is_correct', true)->count(),
            'total' => $total,
            // Thời gian do máy bé đo (không tính lúc mất mạng); chặn giá trị vô lý.
            'duration_sec' => max(0, min($durationSec, 86400)),
        ])->save();
    }
}
