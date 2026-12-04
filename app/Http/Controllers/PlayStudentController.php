<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Events\RecordEvent;
use App\Actions\Play\BuildPlayPage;
use App\Enums\EventName;
use App\Http\Requests\Play\SavePlayStudentRequest;
use App\Models\Assignment;
use App\Models\Student;
use Illuminate\Http\JsonResponse;

/**
 * F1 (P1.12): phụ huynh chọn tên bé trong danh sách lớp. Ghi vào session để tải lại trang vẫn đúng bé, và trả style
 * bé đó đã nhớ (F3b). Chỉ nhận id của bé còn trong lớp được giao; bé lưu trữ hoặc bé lớp khác báo 422.
 * Token sai/hết hạn/thu hồi cùng trả 404 như mọi route của màn chơi.
 */
class PlayStudentController extends Controller
{
    public function save(SavePlayStudentRequest $request, string $token, BuildPlayPage $page, RecordEvent $events): JsonResponse
    {
        $assignment = Assignment::query()->active()->where('token', $token)->with('snapshot')->first();
        abort_if($assignment === null, 404);

        $student = Student::query()
            ->whereKey((int) $request->validated('student_id'))
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->first();
        abort_if($student === null, 422, 'Bé không thuộc lớp này.');

        $request->session()->put(PlayController::studentSessionKey($assignment), $student->id);
        $events->handle(EventName::StudentPicked, $assignment, $student);

        return response()->json([
            'student' => $page->student($student),
            'style' => $page->styleFor($assignment, $student),
        ]);
    }
}
