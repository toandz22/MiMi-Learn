<?php

declare(strict_types=1);

namespace App\Actions\Classrooms;

use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\Student;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/** Số liệu cho B3: từng bé (bài đã chơi, điểm trung bình, lần cuối) và các bài đã giao cho lớp. */
final class ClassroomStats
{
    /**
     * @return array{
     *     students: list<array{id: int, display_name: string, code: string|null, played: int, average_percent: int|null, last_played_at: string|null}>,
     *     assigned_count: int,
     *     assignments: list<array{id: int, title: string, due_at: string|null, is_active: bool, played: int, total: int}>
     * }
     */
    public function __invoke(Classroom $classroom): array
    {
        $students = $classroom->students()->orderBy('id')->get();

        $assignments = $classroom->assignments()
            ->with('snapshot.activity:id,title')
            ->latest('id')
            ->get();

        $open = $assignments->whereNull('revoked_at');

        // Chỉ tính lượt chơi đã xong. Không dùng tên bé trong truy vấn: chỉ dùng id.
        $perStudent = Attempt::query()
            ->whereIn('student_id', $students->modelKeys())
            ->whereNotNull('finished_at')
            ->whereIn('assignment_id', $open->modelKeys())
            ->selectRaw('student_id, count(distinct assignment_id) as played, avg(score * 100.0 / nullif(total, 0)) as average_percent, max(finished_at) as last_at')
            ->groupBy('student_id')
            ->get()
            ->keyBy('student_id');

        return [
            'students' => $students->map(function (Student $student) use ($perStudent): array {
                $row = $perStudent->get($student->getKey());

                return [
                    'id' => $student->getKey(),
                    'display_name' => $student->display_name,
                    'code' => $student->code,
                    'played' => (int) ($row->played ?? 0),
                    'average_percent' => $row?->average_percent === null ? null : (int) round((float) $row->average_percent),
                    'last_played_at' => $row?->last_at === null ? null : Carbon::parse($row->last_at)->toIso8601String(),
                ];
            })->values()->all(),
            'assigned_count' => $open->count(),
            'assignments' => $this->assignmentRows($assignments, $students->count()),
        ];
    }

    /**
     * @param  Collection<int, Assignment>  $assignments
     * @return list<array{id: int, title: string, due_at: string|null, is_active: bool, played: int, total: int}>
     */
    private function assignmentRows(Collection $assignments, int $studentCount): array
    {
        $played = Attempt::query()
            ->whereIn('assignment_id', $assignments->modelKeys())
            ->whereNotNull('finished_at')
            ->selectRaw('assignment_id, count(distinct student_id) as players')
            ->groupBy('assignment_id')
            ->pluck('players', 'assignment_id');

        return $assignments->map(fn (Assignment $a): array => [
            'id' => $a->getKey(),
            'title' => $a->snapshot->activity->title,
            'due_at' => $a->due_at instanceof CarbonInterface ? $a->due_at->toIso8601String() : null,
            'is_active' => $a->isActive(),
            'played' => (int) ($played[$a->getKey()] ?? 0),
            'total' => $studentCount,
        ])->values()->all();
    }
}
