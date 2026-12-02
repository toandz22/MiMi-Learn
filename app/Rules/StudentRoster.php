<?php

declare(strict_types=1);

namespace App\Rules;

use App\Actions\Classrooms\AddStudents;
use App\Actions\Classrooms\ParseStudentRoster;
use App\Actions\Classrooms\StudentName;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Kiểm danh sách bé nhập ở B4: từng dòng (dài, giống SĐT/ngày sinh) và tổng số bé tối đa mỗi lớp.
 * Thông báo gom vào một chuỗi (mỗi lỗi một dòng) vì Inertia chỉ hiện một lỗi cho mỗi ô.
 */
final class StudentRoster implements ValidationRule
{
    /** @param int $existing số bé đã có trong lớp (0 khi tạo lớp mới) */
    public function __construct(private readonly int $existing = 0) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $parsed = (new ParseStudentRoster)((string) $value);

        $messages = [];

        foreach (array_slice($parsed['problems'], 0, 5) as $problem) {
            $messages[] = __('classes.roster.'.$problem['problem'], [
                'line' => $problem['line'],
                'max' => StudentName::MAX_LENGTH,
            ]);
        }

        $remaining = max(0, AddStudents::MAX_PER_CLASS - $this->existing);

        if (count($parsed['names']) > $remaining) {
            $messages[] = __('classes.roster.too_many', [
                'max' => AddStudents::MAX_PER_CLASS,
                'remaining' => $remaining,
            ]);
        }

        if ($messages !== []) {
            $fail(implode("\n", $messages));
        }
    }
}
