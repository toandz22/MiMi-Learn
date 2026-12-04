<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Assignments\AssignmentProgress;
use App\Actions\Assignments\BuildZaloMessage;
use App\Actions\Assignments\CreateAssignment;
use App\Enums\ActivityStatus;
use App\Http\Requests\Assignments\StoreAssignmentRequest;
use App\Models\Activity;
use App\Models\Assignment;
use App\Models\Classroom;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * E1 giao bài, E2 gửi link Zalo, E3 danh sách bài đã giao. Policy: cô chỉ thấy bài giao cho lớp của mình (404 nếu không).
 */
class AssignmentController extends Controller
{
    private const TABS = ['all', 'open', 'expired', 'revoked'];

    private const PER_PAGE = 15;

    /** E3. Danh sách bài đã giao: tab Tất cả, Đang mở, Hết hạn, Đã thu hồi. */
    public function index(Request $request, AssignmentProgress $progress): Response
    {
        $tab = in_array($request->query('tab'), self::TABS, true) ? (string) $request->query('tab') : 'all';

        $query = Assignment::query()
            ->whereHas('classroom', fn ($q) => $q->where('teacher_id', $request->user()->getKey()))
            ->with(['classroom:id,name', 'snapshot:id,activity_id,payload'])
            ->latest('id');

        match ($tab) {
            'open' => $query->active(),
            'expired' => $query->expired(),
            'revoked' => $query->revoked(),
            default => null,
        };

        $page = $query->paginate(self::PER_PAGE)->withQueryString();
        $counts = $progress->counts($page->getCollection());

        return Inertia::render('assignments/index', [
            'tab' => $tab,
            'assignments' => [
                'data' => $page->getCollection()->map(fn (Assignment $a): array => [
                    'id' => $a->getKey(),
                    'title' => (string) ($a->snapshot->payload['title'] ?? ''),
                    'classroom' => $a->classroom->name,
                    'due_at' => $a->due_at instanceof CarbonInterface ? $a->due_at->toIso8601String() : null,
                    'status' => $a->linkStatus(),
                    'played' => $counts[$a->getKey()]['played'] ?? 0,
                    'total' => $counts[$a->getKey()]['total'] ?? 0,
                ])->values()->all(),
                'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
            ],
        ]);
    }

    /** E1. Chọn lớp, hạn, giọng và tùy chọn. `?activity=` từ D7, `?classroom=` từ B3. */
    public function create(Request $request): Response
    {
        $teacher = $request->user();

        $activities = Activity::query()
            ->where('owner_id', $teacher->getKey())
            ->where('status', ActivityStatus::Published)
            ->with('snapshots')
            ->latest('updated_at')
            ->get();

        $classrooms = Classroom::query()
            ->where('teacher_id', $teacher->getKey())
            ->whereNull('archived_at')
            ->withCount(['students' => fn ($q) => $q->whereNull('archived_at')])
            ->orderBy('name')
            ->get();

        $requestedActivity = (int) $request->query('activity');
        $requestedClassroom = (int) $request->query('classroom');

        return Inertia::render('assignments/create', [
            'activities' => $activities->map(function (Activity $a): array {
                $latest = $a->snapshots->sortByDesc('version')->first();
                $payload = $latest?->payload ?? [];

                return [
                    'id' => $a->getKey(),
                    'title' => $a->title,
                    'games' => array_values((array) ($payload['games'] ?? [])),
                    'words_count' => count((array) ($payload['words'] ?? [])),
                    'age_band' => $payload['age_band'] ?? null,
                    'voice' => $payload['voice'] ?? ['accent' => $a->default_accent->value, 'gender' => $a->voice_gender->value, 'rate' => $a->speech_rate->value],
                    'has_unpublished_changes' => $latest !== null && $a->updated_at !== null && $a->updated_at->gt($latest->published_at),
                ];
            })->values()->all(),
            'classrooms' => $classrooms->map(fn (Classroom $c): array => [
                'id' => $c->getKey(),
                'name' => $c->name,
                'students_count' => $c->students_count,
            ])->values()->all(),
            'selected' => [
                'activity_id' => $activities->contains('id', $requestedActivity) ? $requestedActivity : $activities->first()?->getKey(),
                'classroom_id' => $classrooms->contains('id', $requestedClassroom) ? $requestedClassroom : $classrooms->first()?->getKey(),
            ],
            'defaultDueDate' => now((string) config('mimi.assignments.timezone'))->addDays((int) config('mimi.assignments.default_days'))->toDateString(),
            'today' => now((string) config('mimi.assignments.timezone'))->toDateString(),
            'openLinks' => ['count' => CreateAssignment::openLinkCount($teacher), 'limit' => (int) config('mimi.limits.open_links')],
        ]);
    }

    public function store(StoreAssignmentRequest $request, CreateAssignment $create): RedirectResponse
    {
        $data = $request->validated();

        $assignment = $create->handle(
            $request->user(),
            Activity::query()->findOrFail($data['activity_id']),
            Classroom::query()->findOrFail($data['classroom_id']),
            $data,
        );

        return to_route('assignments.share', $assignment)->with('success', __('assignments.flash.created'));
    }

    /** E2. Link, tin nhắn mẫu Zalo, bé nào đã chơi. */
    public function share(Assignment $assignment, AssignmentProgress $progress, BuildZaloMessage $zalo): Response
    {
        Gate::authorize('view', $assignment);
        $assignment->load(['classroom:id,name,teacher_id', 'snapshot:id,activity_id,payload']);

        $roster = $progress->roster($assignment);

        return Inertia::render('assignments/share', [
            'assignment' => [
                'id' => $assignment->getKey(),
                'title' => (string) ($assignment->snapshot->payload['title'] ?? ''),
                'classroom' => $assignment->classroom->name,
                'link' => $assignment->playUrl(),
                'due_at' => $assignment->due_at instanceof CarbonInterface ? $assignment->due_at->toIso8601String() : null,
                'status' => $assignment->linkStatus(),
                // Tin nhắn lưu lúc giao; bản ghi cũ chưa có thì dựng lại.
                'zalo_message' => $assignment->zalo_message ?? $zalo->handle($assignment),
            ],
            'roster' => $roster,
            'played' => count(array_filter($roster, fn (array $s): bool => $s['played'])),
        ]);
    }

    /** E3 "Thu hồi": đặt `revoked_at`. Bấm lại không đổi giờ thu hồi đầu tiên. */
    public function revoke(Assignment $assignment): RedirectResponse
    {
        Gate::authorize('revoke', $assignment);

        if ($assignment->revoked_at === null) {
            $assignment->forceFill(['revoked_at' => now()])->save();
        }

        return back()->with('success', __('assignments.flash.revoked'));
    }
}
