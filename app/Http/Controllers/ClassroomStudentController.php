<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Classrooms\AddStudents;
use App\Actions\Classrooms\ParseStudentRoster;
use App\Http\Requests\Classrooms\AddStudentsRequest;
use App\Http\Requests\Classrooms\UpdateStudentRequest;
use App\Models\Classroom;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Bé trong lớp. Route lồng /classes/{classroom}/students/{student} có ràng buộc bé thuộc lớp đó,
 * và policy của lớp bảo đảm cô chỉ đụng vào lớp của mình. Chỉ dùng id, không đưa tên bé vào URL.
 */
class ClassroomStudentController extends Controller
{
    /** B4 ở chế độ "thêm bé vào lớp đã có" (nút `Thêm bé` ở B3). */
    public function create(Classroom $classroom): Response
    {
        Gate::authorize('update', $classroom);

        return Inertia::render('classes/add-students', [
            'classroom' => [
                'id' => $classroom->getKey(),
                'name' => $classroom->name,
                'age_band' => $classroom->age_band?->value,
            ],
            // Để xem trước đúng mã tiếp theo và tên trùng. Dữ liệu của chính lớp của cô.
            'existing' => $classroom->students()->orderBy('id')->get(['display_name', 'code'])
                ->map(fn (Student $s): array => ['display_name' => $s->display_name, 'code' => $s->code])
                ->all(),
        ]);
    }

    public function store(AddStudentsRequest $request, Classroom $classroom, ParseStudentRoster $parse, AddStudents $add): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $add($classroom, $parse((string) $request->validated('students'))['names']);

        return to_route('classes.show', $classroom)->with('success', __('classes.flash.students_added'));
    }

    public function update(UpdateStudentRequest $request, Classroom $classroom, Student $student): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $student->update([
            'display_name' => AddStudents::uniqueName($classroom, $request->validated('display_name'), $student, $student->code),
        ]);

        return back()->with('success', __('classes.flash.student_updated'));
    }

    /** Xóa bé xóa luôn kết quả của bé (khóa ngoại cascade: attempts → attempt_answers). */
    public function destroy(Classroom $classroom, Student $student): RedirectResponse
    {
        Gate::authorize('update', $classroom);

        $student->delete();

        return back()->with('success', __('classes.flash.student_deleted'));
    }
}
