<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Event;
use Illuminate\Console\Command;

/** P1.15: xóa sự kiện đo lường quá hạn lưu (mặc định 90 ngày, `MIMI_EVENTS_RETENTION_DAYS`). Chạy hằng ngày (routes/console.php). */
class EventsPrune extends Command
{
    protected $signature = 'events:prune';

    protected $description = 'Xóa sự kiện đo lường cũ hơn thời hạn lưu';

    public function handle(): int
    {
        $days = max(1, (int) config('mimi.events.retention_days'));
        $deleted = Event::query()->where('created_at', '<', now()->subDays($days))->delete();

        $this->components->info(__('admin.measurement.pruned', ['count' => $deleted, 'days' => $days]));

        return self::SUCCESS;
    }
}
