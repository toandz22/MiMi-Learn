<?php

declare(strict_types=1);

namespace App\Actions\Events;

use App\Enums\EventName;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Event;
use App\Models\Student;
use App\Support\Events\DeviceInfo;
use Illuminate\Http\Request;
use Throwable;

/**
 * Ghi một sự kiện đo lường (docs/events.md). Chỉ nhận id nội bộ (từ model) và `props` do code truyền vào, không bao giờ
 * nhận chữ từ người dùng. Máy rút gọn lấy từ user agent của yêu cầu hiện tại; user agent gốc không được lưu.
 *
 * Đo lường hỏng không được làm hỏng việc chơi: mọi lỗi ghi được nuốt (và báo qua `report()`), trả null.
 */
class RecordEvent
{
    public function __construct(private readonly Request $request) {}

    /**
     * @param  array<string, scalar|null>  $props
     */
    public function handle(
        EventName $name,
        ?Assignment $assignment = null,
        ?Student $student = null,
        ?Attempt $attempt = null,
        array $props = [],
    ): ?Event {
        try {
            return Event::query()->create([
                'name' => $name,
                'assignment_id' => $assignment?->id,
                'classroom_id' => $assignment?->classroom_id ?? $student?->classroom_id,
                'student_id' => $student?->id ?? $attempt?->student_id,
                'attempt_id' => $attempt?->id,
                ...DeviceInfo::fromUserAgent($this->request->userAgent()),
                'props' => $props === [] ? null : $props,
            ]);
        } catch (Throwable $e) {
            report($e);

            return null;
        }
    }
}
