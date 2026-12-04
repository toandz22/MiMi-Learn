<?php

declare(strict_types=1);

namespace App\Actions\Dashboard;

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\Classroom;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Số liệu cho B1 (Tổng quan của cô). Mọi truy vấn đều giới hạn theo cô đang đăng nhập,
 * chỉ dùng id (không đưa tên bé vào truy vấn hay log).
 */
final class TeacherOverview
{
    /** Số dòng "Bài đang giao" và số "từ hay nhầm" hiện trên B1. */
    private const ASSIGNMENT_ROWS = 5;

    private const CONFUSED_WORDS = 4;

    /**
     * @return array{
     *     stats: array{classes: int, open_assignments: int, students_played_this_week: int, drafts: int},
     *     assignments: list<array{id: int, title: string, classroom: string, due_at: string|null, played: int, total: int}>,
     *     confused_words: list<string>
     * }
     */
    public function __invoke(User $teacher): array
    {
        $classrooms = fn (): Builder => Classroom::query()->where('teacher_id', $teacher->getKey())->whereNull('archived_at');

        $open = fn (): Builder => Assignment::query()
            ->whereIn('classroom_id', $classrooms()->select('id'))
            ->whereNull('revoked_at')
            ->where(fn (Builder $q) => $q->whereNull('due_at')->orWhere('due_at', '>', now()));

        $teacherAttempts = fn (): Builder => Attempt::query()
            ->whereIn('assignment_id', Assignment::query()
                ->whereIn('classroom_id', $classrooms()->select('id'))
                ->select('id'));

        $rows = $open()
            ->with(['classroom:id,name', 'snapshot.activity:id,title'])
            ->withCount([
                'attempts as players' => fn (Builder $q) => $q->whereNotNull('finished_at')->select(DB::raw('count(distinct student_id)')),
            ])
            ->orderByRaw('due_at is null, due_at')
            ->limit(self::ASSIGNMENT_ROWS)
            ->get();

        $sizes = DB::table('students')
            ->whereIn('classroom_id', $rows->pluck('classroom_id')->unique())
            ->whereNull('archived_at')
            ->groupBy('classroom_id')
            ->selectRaw('classroom_id, count(*) as total')
            ->pluck('total', 'classroom_id');

        return [
            'stats' => [
                'classes' => $classrooms()->count(),
                'open_assignments' => $open()->count(),
                'students_played_this_week' => (int) $teacherAttempts()
                    ->where('started_at', '>=', now()->startOfWeek())
                    ->distinct()
                    ->count('student_id'),
                'drafts' => Activity::query()
                    ->where('owner_id', $teacher->getKey())
                    ->where('status', ActivityStatus::Draft)
                    ->count(),
            ],
            'assignments' => $rows->map(fn (Assignment $a): array => [
                'id' => $a->getKey(),
                'title' => $a->snapshot->activity->title,
                'classroom' => $a->classroom->name,
                'due_at' => $a->due_at instanceof CarbonInterface ? $a->due_at->toIso8601String() : null,
                'played' => (int) $a->players,
                'total' => (int) ($sizes[$a->classroom_id] ?? 0),
            ])->values()->all(),
            'confused_words' => $this->confusedWords($teacher),
        ];
    }

    /**
     * Từ các bé trả lời sai nhiều nhất (trên các bài của cô). Chỉ tính lượt ĐÃ NỘP của bé còn trong lớp (khớp với E4).
     *
     * @return list<string>
     */
    private function confusedWords(User $teacher): array
    {
        $attemptIds = Attempt::query()
            ->whereIn('assignment_id', Assignment::query()
                ->whereIn('classroom_id', Classroom::query()->where('teacher_id', $teacher->getKey())->select('id'))
                ->select('id'))
            ->whereNotNull('finished_at')
            ->whereHas('student', fn (Builder $q) => $q->whereNull('archived_at'))
            ->select('id');

        return AttemptAnswer::query()
            ->join('words', 'words.id', '=', 'attempt_answers.word_id')
            ->whereIn('attempt_answers.attempt_id', $attemptIds)
            ->where('attempt_answers.is_correct', false)
            ->groupBy('words.id', 'words.headword')
            ->orderByRaw('count(*) desc')
            ->orderBy('words.headword')
            ->limit(self::CONFUSED_WORDS)
            ->pluck('words.headword')
            ->all();
    }
}
