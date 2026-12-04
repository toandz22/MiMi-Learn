<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Student;
use Illuminate\Support\Collection;

/**
 * "Bé nào đã chơi" (E2) và số bé đã chơi (E3). Chỉ tính lượt chơi ĐÃ XONG của bé còn trong lớp (không lưu trữ).
 * Chỉ dùng id nội bộ trong truy vấn; tên bé chỉ để hiện cho chính cô giáo của lớp.
 */
class AssignmentProgress
{
    /**
     * @param  Collection<int, Assignment>  $assignments
     * @return array<int, array{played: int, total: int}> theo id bài giao
     */
    public function counts(Collection $assignments): array
    {
        if ($assignments->isEmpty()) {
            return [];
        }

        $played = Attempt::query()
            ->whereIn('assignment_id', $assignments->modelKeys())
            ->whereNotNull('finished_at')
            ->whereHas('student', fn ($q) => $q->whereNull('archived_at'))
            ->selectRaw('assignment_id, count(distinct student_id) as players')
            ->groupBy('assignment_id')
            ->pluck('players', 'assignment_id');

        $totals = [];
        foreach ($assignments->pluck('classroom_id')->unique() as $classroomId) {
            $totals[$classroomId] = Student::query()->where('classroom_id', $classroomId)->whereNull('archived_at')->count();
        }

        return $assignments->mapWithKeys(fn (Assignment $a): array => [
            $a->getKey() => ['played' => (int) ($played[$a->getKey()] ?? 0), 'total' => $totals[$a->classroom_id] ?? 0],
        ])->all();
    }

    /**
     * @return list<array{id: int, name: string, played: bool}> theo thứ tự bé trong lớp
     */
    public function roster(Assignment $assignment): array
    {
        $finished = Attempt::query()
            ->where('assignment_id', $assignment->getKey())
            ->whereNotNull('finished_at')
            ->pluck('student_id')
            ->flip();

        return $assignment->classroom->students()
            ->whereNull('archived_at')
            ->orderBy('id')
            ->get(['id', 'display_name'])
            ->map(fn ($student): array => ['id' => $student->getKey(), 'name' => $student->display_name, 'played' => $finished->has($student->getKey())])
            ->all();
    }
}
