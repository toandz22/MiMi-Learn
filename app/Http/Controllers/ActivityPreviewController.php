<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Activities\BuildActivityPayload;
use App\Actions\Activities\PublishActivity;
use App\Actions\Play\BuildPlayPage;
use App\Enums\VisualStyle;
use App\Models\Activity;
use App\Support\Activities\ActivityChecklist;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** D7. Xem thử trò chơi và xuất bản. Xem thử chạy CHÍNH khung chạy của bé (P1.07), chế độ không ghi attempt. */
class ActivityPreviewController extends Controller
{
    /** Trang D7: khung điện thoại/máy tính bảng, danh sách kiểm, nút Xuất bản và Giao bài. */
    public function show(Activity $activity, PublishActivity $publish): Response
    {
        Gate::authorize('view', $activity);

        $latest = $activity->snapshots()->orderByDesc('version')->first();

        return Inertia::render('activities/preview', [
            'activity' => [
                'id' => $activity->getKey(),
                'title' => $activity->title,
                'status' => $activity->status->value,
                'version' => $latest?->version,
                'has_unpublished_changes' => $latest !== null && $publish->hasChangesSince($activity, $latest),
            ],
            'checklist' => ActivityChecklist::for($activity),
            // Địa chỉ không có token: xem thử cần đăng nhập và là chủ bài.
            'frameUrl' => route('activities.preview.play', $activity, false),
        ]);
    }

    /**
     * Màn chơi dùng trong khung xem thử (iframe) và ở "Chơi thử đầy đủ". Không bé, không ghi kết quả.
     * `?style=<mã>` (D6 "Xem màn chơi mẫu của bé"): xem bài với đúng style đó, không qua bước bé chọn style.
     */
    public function play(Request $request, Activity $activity, BuildActivityPayload $payload, BuildPlayPage $page): HttpResponse
    {
        Gate::authorize('view', $activity);

        $data = $payload->handle($activity);

        $sample = VisualStyle::tryFrom((string) $request->query('style', ''));
        if ($sample !== null) {
            $data['visual_style'] = $sample->value;
            $data['allowed_styles'] = [$sample->value];
            $data['kid_can_pick_style'] = false;
        }

        return PlayController::render($page->forPreview($data, $data['voice']));
    }

    /** Xuất bản: chụp bản cố định. Bản đã giao không đổi khi cô sửa bài sau đó. */
    public function publish(Activity $activity, PublishActivity $publish): RedirectResponse
    {
        Gate::authorize('publish', $activity);

        try {
            $snapshot = $publish->handle($activity);
        } catch (ValidationException $e) {
            // Gộp lý do chặn thành một câu cho trang D7.
            throw ValidationException::withMessages(['publish' => implode(' ', $e->errors()['publish'] ?? [])]);
        }

        return to_route('activities.preview', $activity)->with('success', __('activities.flash.published', ['version' => $snapshot->version]));
    }
}
