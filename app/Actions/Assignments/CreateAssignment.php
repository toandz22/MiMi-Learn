<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Actions\Activities\PublishActivity;
use App\Models\Activity;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Giao bài cho lớp (E1): chụp bản cố định của bài (nguyên tắc 2; chưa xuất bản hoặc đã sửa sau lần xuất bản gần nhất thì
 * `PublishActivity` chụp bản mới, chưa đổi gì thì dùng lại bản cũ), rồi tạo `assignments` với token ngẫu nhiên.
 * Lớp và bài phải của chính cô (FormRequest đã kiểm; ở đây kiểm lại để Action không bao giờ tin đầu vào).
 */
class CreateAssignment
{
    public function __construct(
        private readonly PublishActivity $publish,
        private readonly BuildZaloMessage $zaloMessage,
    ) {}

    /**
     * @param  array{due_date: string, accent: string, voice_gender: string, speech_rate: string, show_results_to_parent: bool, allow_replay: bool, kid_can_pick_style: bool}  $options
     *
     * @throws ValidationException khi hết hạn mức link đang mở, hoặc bài chưa đủ điều kiện xuất bản
     */
    public function handle(User $teacher, Activity $activity, Classroom $classroom, array $options): Assignment
    {
        abort_unless($activity->owner_id === $teacher->getKey() && $classroom->teacher_id === $teacher->getKey(), 404);

        $this->guardOpenLinkLimit($teacher);

        $assignment = DB::transaction(function () use ($activity, $classroom, $options): Assignment {
            $snapshot = $this->publish->handle($activity);

            return Assignment::query()->create([
                'activity_snapshot_id' => $snapshot->getKey(),
                'classroom_id' => $classroom->getKey(),
                'due_at' => self::endOfDay($options['due_date']),
                // Link hết hiệu lực cùng lúc với hạn làm bài (cuối ngày đó).
                'expires_at' => self::endOfDay($options['due_date']),
                'accent' => $options['accent'],
                'voice_gender' => $options['voice_gender'],
                'speech_rate' => $options['speech_rate'],
                'show_results_to_parent' => $options['show_results_to_parent'],
                'allow_replay' => $options['allow_replay'],
                'kid_can_pick_style' => $options['kid_can_pick_style'],
            ]);
        });

        $assignment->load('snapshot');
        $assignment->update(['zalo_message' => $this->zaloMessage->handle($assignment)]);

        return $assignment;
    }

    /** Cuối ngày `Y-m-d` theo giờ Việt Nam. */
    public static function endOfDay(string $date): CarbonImmutable
    {
        return CarbonImmutable::parse($date, (string) config('mimi.assignments.timezone'))->endOfDay();
    }

    /** Số link đang mở (chưa hết hạn, chưa thu hồi) của một cô. */
    public static function openLinkCount(User $teacher): int
    {
        return Assignment::query()->active()->whereHas('classroom', fn ($q) => $q->where('teacher_id', $teacher->getKey()))->count();
    }

    private function guardOpenLinkLimit(User $teacher): void
    {
        $limit = (int) config('mimi.limits.open_links');

        if (self::openLinkCount($teacher) >= $limit) {
            throw ValidationException::withMessages(['limit' => __('assignments.errors.open_link_limit', ['limit' => $limit])]);
        }
    }
}
