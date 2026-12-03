<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Activities\SyncActivityWords;
use App\Actions\Words\BuildWordPickerProps;
use App\Http\Requests\Activities\StoreActivityRequest;
use App\Http\Requests\Words\ListWordsRequest;
use App\Models\Activity;
use App\Models\Word;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/** Bước "1. Nội dung" của trình tạo bài: chọn từ từ ngân hàng (dùng lại bộ chọn từ của C1). */
class ActivityWordController extends Controller
{
    /**
     * Bài mới: bộ chọn từ trống (hoặc giữ các từ cô đã chọn ở C1).
     * `?activity={id}`: mở lại bước này cho bài có sẵn, các từ của bài được chọn sẵn.
     */
    public function pick(ListWordsRequest $request, BuildWordPickerProps $props): Response
    {
        $activity = null;
        $activityId = $request->query('activity');
        if ($activityId !== null) {
            $activity = Activity::query()->with('words')->findOrFail((int) $activityId);
            Gate::authorize('update', $activity);
        }

        return Inertia::render('activities/pick-words', [
            ...$props->handle($request->user(), $request->validated()),
            'activity' => $activity === null ? null : [
                'id' => $activity->getKey(),
                'title' => $activity->title,
                'words' => $activity->words->map(fn (Word $word): array => ['id' => $word->getKey(), 'headword' => $word->headword])->values(),
            ],
        ]);
    }

    /** Đổi bộ từ của bài có sẵn, rồi về D6. */
    public function update(StoreActivityRequest $request, Activity $activity, SyncActivityWords $sync): RedirectResponse
    {
        Gate::authorize('update', $activity);

        $sync->handle($activity, $request->user(), $request->wordIds());

        return to_route('activities.games', $activity)->with('success', __('activities.flash.words_saved'));
    }
}
