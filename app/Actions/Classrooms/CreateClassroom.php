<?php

declare(strict_types=1);

namespace App\Actions\Classrooms;

use App\Enums\AgeBand;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Tạo lớp của cô kèm danh sách bé (có thể rỗng). */
final class CreateClassroom
{
    /** @param list<string> $names tên bé đã làm sạch và đã kiểm hợp lệ */
    public function __invoke(User $teacher, string $name, AgeBand $ageBand, array $names): Classroom
    {
        return DB::transaction(function () use ($teacher, $name, $ageBand, $names): Classroom {
            $classroom = Classroom::query()->create([
                'teacher_id' => $teacher->getKey(),
                'name' => $name,
                'age_band' => $ageBand,
            ]);

            (new AddStudents)($classroom, $names);

            return $classroom;
        });
    }
}
