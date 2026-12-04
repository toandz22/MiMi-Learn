<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Actions\Events\BuildEventsReport;
use App\Enums\EventName;
use Illuminate\Console\Command;

/** P1.15: in số liệu đo lường ra terminal (cùng số liệu với trang /admin/measurement). */
class EventsReport extends Command
{
    protected $signature = 'events:report';

    protected $description = 'In số lượt mở link, chọn bé, bắt đầu, hoàn thành và lỗi âm thanh theo máy';

    public function handle(BuildEventsReport $report): int
    {
        $data = $report->handle();
        $text = fn (string $key): string => __('admin.measurement.'.$key);

        $this->components->info($text('totals_title'));
        $this->table(
            [$text('event'), $text('d7'), $text('d30')],
            collect(BuildEventsReport::COUNTED)->map(fn (EventName $name): array => [
                __('admin.measurement.events.'.$name->value),
                $data['totals'][$name->value]['d7'],
                $data['totals'][$name->value]['d30'],
            ])->all(),
        );
        $this->line($text('completion_rate').': '.$this->percent($data['completionRate']['d7']).' ('.$text('d7').'), '.$this->percent($data['completionRate']['d30']).' ('.$text('d30').')');

        $this->newLine();
        $this->components->info($text('audio_title').' ('.$text('d30').'): '.$data['audioErrorTotal']);
        $this->table(
            [$text('col_os'), $text('col_browser'), $text('col_kind'), $text('col_errors'), $text('col_opens')],
            array_map(fn (array $row): array => [
                __('admin.measurement.os.'.$row['os']),
                __('admin.measurement.browser.'.$row['browser']),
                __('admin.measurement.kinds.'.$row['kind']),
                $row['count'],
                $row['opens'],
            ], $data['audioErrors']),
        );

        return self::SUCCESS;
    }

    private function percent(?int $value): string
    {
        return $value === null ? '—' : $value.'%';
    }
}
