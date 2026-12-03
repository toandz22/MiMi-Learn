<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Activities\CreateDraftActivity;
use App\Actions\Activities\UpdateActivity;
use App\Enums\ActivityStatus;
use App\Enums\VisualStyle;
use App\Http\Requests\Activities\StoreActivityRequest;
use App\Http\Requests\Activities\UpdateActivityRequest;
use App\Models\Activity;
use App\Models\Word;
use App\Support\Activities\ActivityChecklist;
use App\Support\Activities\ActivitySettings;
use App\Support\Activities\GameCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Bài của tôi (danh sách), D1 (chọn cách tạo bài), D6 (trò chơi và cài đặt). Trình tạo bài KHÔNG bắt buộc AI.
 * Policy: cô chỉ thấy bài của mình.
 */
class ActivityController extends Controller
{
    private const TABS = ['draft', 'published'];

    private const PER_PAGE = 20;

    /** Bài của tôi: tab Nháp, Đã xuất bản. */
    public function index(Request $request): Response
    {
        $tab = in_array($request->query('tab'), self::TABS, true) ? (string) $request->query('tab') : 'draft';
        $owned = Activity::query()->where('owner_id', $request->user()->getKey());

        $counts = (clone $owned)->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        $activities = (clone $owned)
            ->where('status', $tab === 'published' ? ActivityStatus::Published : ActivityStatus::Draft)
            ->withCount('words')
            ->withMax('snapshots as latest_version', 'version')
            ->withMax('snapshots as last_published_at', 'published_at')
            ->latest('updated_at')->latest('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        return Inertia::render('activities/index', [
            'tab' => $tab,
            'counts' => [
                'draft' => (int) ($counts[ActivityStatus::Draft->value] ?? 0),
                'published' => (int) ($counts[ActivityStatus::Published->value] ?? 0),
            ],
            'activities' => [
                'data' => $activities->getCollection()->map(fn (Activity $a): array => [
                    'id' => $a->getKey(),
                    'title' => $a->title,
                    'words_count' => $a->words_count,
                    'games_count' => count($a->games ?? []),
                    'updated_at' => $a->updated_at?->toIso8601String(),
                    'version' => $a->latest_version !== null ? (int) $a->latest_version : null,
                    'has_unpublished_changes' => $a->last_published_at !== null
                        && $a->updated_at !== null && $a->updated_at->gt(Carbon::parse($a->last_published_at)),
                ])->values(),
                'meta' => [
                    'current_page' => $activities->currentPage(),
                    'last_page' => $activities->lastPage(),
                    'total' => $activities->total(),
                ],
            ],
        ]);
    }

    /** D1. Chọn cách tạo bài: "Tự chọn từ" là đường chính; AI và Thư viện chưa có ("Sắp có"). */
    public function create(): Response
    {
        return Inertia::render('activities/create');
    }

    /** Tạo bài nháp từ các từ đã chọn rồi sang D6. */
    public function store(StoreActivityRequest $request, CreateDraftActivity $create): RedirectResponse
    {
        $activity = $create->handle($request->user(), $request->wordIds());

        return to_route('activities.games', $activity);
    }

    /** D6. Chọn trò chơi và cài đặt. */
    public function games(Activity $activity): Response
    {
        Gate::authorize('update', $activity);

        $checklist = ActivityChecklist::for($activity);

        return Inertia::render('activities/games', [
            'activity' => [
                'id' => $activity->getKey(),
                'title' => $activity->title,
                'status' => $activity->status->value,
                // Chuỗi trò thật sự chơi được; trò đã mất điều kiện (ví dụ hình bị gỡ) tự rơi khỏi chuỗi.
                'games' => $checklist['games'],
                'settings' => ActivitySettings::normalize($activity->game_settings),
                'voice' => [
                    'accent' => $activity->default_accent->value,
                    'gender' => $activity->voice_gender->value,
                    'rate' => $activity->speech_rate->value,
                ],
                'visual_style' => $activity->visual_style,
                'allowed_styles' => array_values($activity->allowed_styles ?? [$activity->visual_style]),
                'kid_can_pick_style' => $activity->kid_can_pick_style,
            ],
            'words' => $activity->words->map(fn (Word $word): array => [
                'id' => $word->getKey(),
                'headword' => $word->headword,
                'image_thumb_url' => $word->publicImage()?->variantUrl(200),
            ])->values(),
            'availability' => $checklist['availability'],
            'gameOrder' => GameCatalog::ORDER,
            'styles' => VisualStyle::values(),
        ]);
    }

    /** Lưu nháp tự động (D6). Trả JSON cho máy khách tự lưu; bản không-JSON quay về trang. */
    public function update(UpdateActivityRequest $request, Activity $activity, UpdateActivity $update): JsonResponse|RedirectResponse
    {
        Gate::authorize('update', $activity);

        $activity = $update->handle($activity, $request->validated());

        if ($request->expectsJson()) {
            return response()->json([
                'saved_at' => $activity->updated_at?->toIso8601String(),
                // Máy chủ đã chuẩn hóa: trả lại để giao diện khớp (chuỗi trò còn hợp, tập style).
                'games' => array_values($activity->games ?? []),
                'visual_style' => $activity->visual_style,
                'allowed_styles' => array_values($activity->allowed_styles ?? []),
                'kid_can_pick_style' => $activity->kid_can_pick_style,
            ]);
        }

        return back();
    }
}
