<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Assignments\BuildAssignmentResults;
use App\Actions\Assignments\BuildAttemptReview;
use App\Actions\Assignments\BuildZaloReminder;
use App\Actions\Assignments\ExportResultsCsv;
use App\Models\Assignment;
use App\Models\Student;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * E4 kết quả cả lớp, E5 kết quả từng bé, tải CSV. Policy `view`: cô chỉ xem kết quả bài giao cho lớp của mình (404 nếu không).
 * Đáp án đúng chỉ có ở các trang này (của cô), không bao giờ ở `/play/...`.
 */
class AssignmentResultsController extends Controller
{
    /** E4. Thẻ số, tỷ lệ đúng theo từ, bảng từng bé, tin nhắn nhắc Zalo. */
    public function show(Assignment $assignment, BuildAssignmentResults $results, BuildZaloReminder $reminder): Response
    {
        Gate::authorize('view', $assignment);

        return Inertia::render('assignments/results', [
            'assignment' => $this->summary($assignment),
            ...$results->handle($assignment),
            'zaloReminder' => $reminder->handle($assignment),
        ]);
    }

    /** E5. Từng câu của một bé; `?attempt=` chọn lượt khi bé chơi lại. */
    public function student(Request $request, Assignment $assignment, Student $student, BuildAttemptReview $review): Response
    {
        Gate::authorize('view', $assignment);
        $this->requireStudentOf($assignment, $student);

        $attemptId = $request->query('attempt');
        $data = $review->handle($assignment, $student, is_numeric($attemptId) ? (int) $attemptId : null);
        abort_if($data === null, 404);

        return Inertia::render('assignments/results-student', [
            'assignment' => $this->summary($assignment),
            ...$data,
        ]);
    }

    /** `Tải kết quả`: CSV. */
    public function export(Assignment $assignment, ExportResultsCsv $csv): StreamedResponse
    {
        Gate::authorize('view', $assignment);

        $rows = $csv->rows($assignment);

        return response()->streamDownload(function () use ($csv, $rows): void {
            $out = fopen('php://output', 'w');
            $csv->write($rows, $out);
            fclose($out);
        }, 'ket-qua-bai-'.$assignment->getKey().'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Cache-Control' => 'no-store',
        ]);
    }

    /** Bé phải thuộc lớp của bài giao và còn trong lớp; không thì 404 (không lộ bé lớp khác có tồn tại). */
    private function requireStudentOf(Assignment $assignment, Student $student): void
    {
        abort_unless($student->classroom_id === $assignment->classroom_id && $student->archived_at === null, 404);
    }

    /** @return array{id: int, title: string, classroom: string, due_at: string|null, status: string} */
    private function summary(Assignment $assignment): array
    {
        $assignment->loadMissing(['classroom:id,name,teacher_id', 'snapshot:id,activity_id,payload']);

        return [
            'id' => $assignment->getKey(),
            'title' => (string) ($assignment->snapshot->payload['title'] ?? ''),
            'classroom' => $assignment->classroom->name,
            'due_at' => $assignment->due_at instanceof CarbonInterface ? $assignment->due_at->toIso8601String() : null,
            'status' => $assignment->linkStatus(),
        ];
    }
}
