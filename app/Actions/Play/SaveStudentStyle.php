<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Models\Assignment;
use App\Models\Student;
use App\Support\Play\StyleChoice;

/**
 * Nhớ style bé chọn ở F3b theo tên bé (`students.preferred_style`, chỉ là khóa style, không dữ liệu cá nhân).
 * Chỉ nhận style nằm trong tập cô bật cho bài này và chỉ khi cô cho bé tự chọn; bé phải thuộc lớp của bài.
 */
class SaveStudentStyle
{
    public function handle(Assignment $assignment, int $studentId, string $style): string
    {
        $student = Student::query()
            ->whereKey($studentId)
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->first();
        abort_if($student === null, 422, 'Bé không thuộc lớp này.');

        $choice = StyleChoice::forPayload($assignment->snapshot->payload);
        abort_unless($choice['canChoose'] && in_array($style, $choice['allowed'], true), 422, 'Style này chưa được bật cho bài.');

        $student->update(['preferred_style' => $style]);

        return $style;
    }
}
