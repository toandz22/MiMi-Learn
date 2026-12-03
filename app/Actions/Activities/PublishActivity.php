<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\ActivitySnapshot;
use App\Support\Activities\ActivityChecklist;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Xuất bản bài: chụp nội dung hiện tại vào `activity_snapshots` (nguyên tắc 2). Assignment và attempt trỏ vào bản chụp,
 * nên sửa bài về sau không đổi bài đã giao; muốn bài mới đến lớp thì xuất bản lại (version + 1).
 * Chưa có thay đổi nào từ bản xuất bản gần nhất thì trả lại chính bản đó (bấm hai lần không tạo bản trùng).
 */
class PublishActivity
{
    public function __construct(private readonly BuildActivityPayload $payload) {}

    /**
     * @throws ValidationException khi thiếu điều kiện xuất bản (ít nhất 3 từ và 1 trò hợp bài)
     */
    public function handle(Activity $activity): ActivitySnapshot
    {
        return DB::transaction(function () use ($activity): ActivitySnapshot {
            // Khóa dòng bài để hai lần bấm gần nhau không cùng cấp một số version.
            $locked = Activity::query()->lockForUpdate()->findOrFail($activity->getKey());

            $checklist = ActivityChecklist::for($locked);
            if (! $checklist['can_publish']) {
                throw ValidationException::withMessages(['publish' => collect($checklist['blockers'])
                    ->map(fn (string $code): string => __('activities.errors.blocker_'.$code, ['min' => ActivityChecklist::MIN_WORDS_TO_PUBLISH]))
                    ->all()]);
            }

            $latest = $locked->snapshots()->orderByDesc('version')->first();
            if ($latest !== null && $locked->status === ActivityStatus::Published && ! $this->hasChangesSince($locked, $latest)) {
                return $latest;
            }

            $now = now();
            $snapshot = ActivitySnapshot::query()->create([
                'activity_id' => $locked->getKey(),
                'version' => ($latest?->version ?? 0) + 1,
                'payload' => $this->payload->handle($locked),
                'published_at' => $now,
            ]);

            // Cùng một thời điểm với bản chụp để "có thay đổi chưa xuất bản" không báo nhầm ngay sau khi xuất bản.
            $locked->forceFill(['status' => ActivityStatus::Published, 'updated_at' => $now])->save();

            return $snapshot;
        });
    }

    public function hasChangesSince(Activity $activity, ActivitySnapshot $snapshot): bool
    {
        return $activity->updated_at !== null && $activity->updated_at->gt($snapshot->published_at);
    }
}
