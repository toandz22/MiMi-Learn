<?php

declare(strict_types=1);

namespace App\Actions\Events;

use App\Enums\EventName;
use App\Models\Event;
use Carbon\CarbonImmutable;

/**
 * Số liệu đo lường cho admin (P1.15): trang `/admin/measurement` và lệnh `php artisan events:report` dùng chung.
 * Không có dữ liệu cá nhân nào trong kết quả: chỉ số đếm và nhãn máy rút gọn.
 *
 * Định nghĩa (docs/events.md): "tỷ lệ hoàn thành" = lượt đã nộp / lượt đã bắt đầu trong cùng khoảng ngày;
 * "lỗi theo máy" nhóm theo (hệ điều hành, trình duyệt, loại lỗi) và kèm số lượt mở link của đúng máy đó để thấy tỷ lệ.
 */
class BuildEventsReport
{
    /** Bốn sự kiện có số đếm trong bảng (lỗi âm thanh có bảng riêng). */
    public const COUNTED = [
        EventName::LinkOpened,
        EventName::StudentPicked,
        EventName::AttemptStarted,
        EventName::AttemptCompleted,
    ];

    /**
     * @return array{
     *     totals: array<string, array{d7: int, d30: int}>,
     *     completionRate: array{d7: int|null, d30: int|null},
     *     daily: list<array{date: string, counts: array<string, int>}>,
     *     audioErrors: list<array{os: string, browser: string, kind: string, count: int, opens: int}>,
     *     audioErrorTotal: int
     * }
     */
    public function handle(?CarbonImmutable $now = null): array
    {
        $now ??= CarbonImmutable::now();
        $since7 = $now->subDays(6)->startOfDay();
        $since30 = $now->subDays(29)->startOfDay();

        $totals = [];
        foreach (self::COUNTED as $name) {
            $totals[$name->value] = [
                'd7' => $this->count($name, $since7),
                'd30' => $this->count($name, $since30),
            ];
        }

        return [
            'totals' => $totals,
            'completionRate' => [
                'd7' => $this->rate($totals, 'd7'),
                'd30' => $this->rate($totals, 'd30'),
            ],
            'daily' => $this->daily($now, $since7),
            'audioErrors' => $this->audioErrors($since30),
            'audioErrorTotal' => $this->count(EventName::AudioError, $since30),
        ];
    }

    private function count(EventName $name, CarbonImmutable $since): int
    {
        return Event::query()->where('name', $name->value)->where('created_at', '>=', $since)->count();
    }

    /** @param array<string, array{d7: int, d30: int}> $totals */
    private function rate(array $totals, string $window): ?int
    {
        $started = $totals[EventName::AttemptStarted->value][$window];

        return $started === 0 ? null : (int) round($totals[EventName::AttemptCompleted->value][$window] / $started * 100);
    }

    /** @return list<array{date: string, counts: array<string, int>}> 7 ngày, mới nhất trước. */
    private function daily(CarbonImmutable $now, CarbonImmutable $since): array
    {
        $names = array_map(fn (EventName $n): string => $n->value, self::COUNTED);
        $rows = [];
        for ($i = 0; $i < 7; $i++) {
            $rows[$now->subDays($i)->toDateString()] = array_fill_keys($names, 0);
        }

        Event::query()->whereIn('name', $names)->where('created_at', '>=', $since)->get(['name', 'created_at'])
            ->each(function (Event $event) use (&$rows): void {
                $day = $event->created_at->toDateString();
                if (isset($rows[$day])) {
                    $rows[$day][$event->name->value]++;
                }
            });

        return array_map(fn (string $date, array $counts): array => ['date' => $date, 'counts' => $counts], array_keys($rows), $rows);
    }

    /** @return list<array{os: string, browser: string, kind: string, count: int, opens: int}> */
    private function audioErrors(CarbonImmutable $since): array
    {
        $opens = Event::query()
            ->where('name', EventName::LinkOpened->value)->where('created_at', '>=', $since)
            ->selectRaw('device_os, device_browser, count(*) as total')
            ->groupBy('device_os', 'device_browser')
            ->get()
            ->mapWithKeys(fn (Event $e): array => [$e->device_os.'|'.$e->device_browser => (int) $e->getAttribute('total')]);

        $errors = Event::query()
            ->where('name', EventName::AudioError->value)->where('created_at', '>=', $since)
            ->get(['device_os', 'device_browser', 'props']);

        return $errors
            ->groupBy(fn (Event $e): string => $e->device_os.'|'.$e->device_browser.'|'.($e->props['kind'] ?? 'unknown'))
            ->map(function ($group, string $key) use ($opens): array {
                [$os, $browser, $kind] = explode('|', $key);

                return ['os' => $os, 'browser' => $browser, 'kind' => $kind, 'count' => $group->count(), 'opens' => (int) ($opens[$os.'|'.$browser] ?? 0)];
            })
            ->sortByDesc('count')
            ->values()
            ->all();
    }
}
