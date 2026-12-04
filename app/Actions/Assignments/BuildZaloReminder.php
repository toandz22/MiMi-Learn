<?php

declare(strict_types=1);

namespace App\Actions\Assignments;

use App\Models\Assignment;
use Carbon\CarbonInterface;

/**
 * "Nhắc nhóm Zalo" (E4): tin nhắn nhắc các bé CHƯA chơi xong, cô sao chép dán vào nhóm. Chữ ở `lang/vi/assignments.php`.
 * [Suy ra] Tin có tên gọi các bé chưa chơi (chỉ tên gọi cô đã nhập, không thêm gì khác); cô sửa được trước khi gửi.
 * Trả null khi mọi bé đã chơi hoặc link không còn mở (nhắc bằng link chết là vô nghĩa).
 */
class BuildZaloReminder
{
    public function __construct(private readonly AssignmentProgress $progress) {}

    public function handle(Assignment $assignment): ?string
    {
        if (! $assignment->isActive()) {
            return null;
        }

        $names = array_column(array_filter(
            $this->progress->roster($assignment),
            fn (array $student): bool => ! $student['played'],
        ), 'name');
        if ($names === []) {
            return null;
        }

        $due = $assignment->due_at;

        return __('assignments.reminder.message', [
            'title' => (string) ($assignment->snapshot->payload['title'] ?? ''),
            'names' => implode(', ', $names),
            'due' => $due instanceof CarbonInterface
                ? $due->timezone((string) config('mimi.assignments.timezone'))->format('d/m/Y')
                : __('assignments.zalo.no_due'),
            'link' => $assignment->playUrl(),
        ]);
    }
}
