<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Classrooms\ClassroomStats;
use App\Actions\Classrooms\CreateClassroom;
use App\Actions\Classrooms\ParseStudentRoster;
use App\Enums\AgeBand;
use App\Http\Requests\Classrooms\StoreClassroomRequest;
use App\Http\Requests\Classrooms\UpdateClassroomRequest;
use App\Models\Classroom;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/** B2 (danh sách lớp), B4 (tạo lớp), B3 (chi tiết lớp). Policy: cô chỉ thấy lớp của mình. */
class ClassroomController extends Controller
{
    /** B2 */
    public function index(Request $request): Response
    {
        $classrooms = Classroom::query()
            ->where('teacher_id', $request->user()->getKey())
            ->whereNull('archived_at')
            ->withCount('students')
            ->with(['assignments' => fn ($q) => $q->latest('id')->limit(1)->with('snapshot.activity:id,title')])
            ->orderBy('name')
            ->get();

        return Inertia::render('classes/index', [
            'classrooms' => $classrooms->map(fn (Classroom $c): array => [
                'id' => $c->getKey(),
                'name' => $c->name,
                'age_band' => $c->age_band?->value,
                'students_count' => $c->students_count,
                'latest_assignment' => $c->assignments->first()?->snapshot->activity->title,
            ])->values(),
        ]);
    }

    /** B4 */
    public function create(): Response
    {
        return Inertia::render('classes/create', ['ageBands' => $this->ageBands()]);
    }

    public function store(StoreClassroomRequest $request, CreateClassroom $createClassroom, ParseStudentRoster $parse): RedirectResponse
    {
        $names = $parse((string) $request->validated('students'))['names'];

        $classroom = $createClassroom(
            $request->user(),
            $request->validated('name'),
            AgeBand::from($request->validated('age_band')),
            $names,
        );

        return to_route('classes.show', $classroom)->with('success', __('classes.flash.created'));
    }

    /** B3 */
    public function show(Classroom $classroom, ClassroomStats $stats): Response
    {
        Gate::authorize('view', $classroom);

        return Inertia::render('classes/show', [
            'classroom' => [
                'id' => $classroom->getKey(),
                'name' => $classroom->name,
                'age_band' => $classroom->age_band?->value,
            ],
            'ageBands' => $this->ageBands(),
            ...$stats($classroom),
        ]);
    }

    public function update(UpdateClassroomRequest $request, Classroom $classroom): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $classroom->update($request->validated());

        return back()->with('success', __('classes.flash.updated'));
    }

    /** Xóa lớp xóa luôn bé, bài giao và kết quả của lớp (cascade ở DB). */
    public function destroy(Classroom $classroom): RedirectResponse
    {
        Gate::authorize('delete', $classroom);

        $classroom->delete();

        return to_route('classes.index')->with('success', __('classes.flash.deleted'));
    }

    /** @return list<string> */
    private function ageBands(): array
    {
        return array_map(fn (AgeBand $band): string => $band->value, AgeBand::cases());
    }
}
