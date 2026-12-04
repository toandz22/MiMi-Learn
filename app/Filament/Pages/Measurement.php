<?php

declare(strict_types=1);

namespace App\Filament\Pages;

use App\Actions\Events\BuildEventsReport;
use App\Enums\EventName;
use Filament\Pages\Page;

/**
 * Đo lường (P1.15): số lượt mở link, chọn bé, bắt đầu, hoàn thành và lỗi âm thanh theo máy. Chỉ admin (cả panel /admin đã khóa
 * theo vai trò). Không có dữ liệu cá nhân: chỉ số đếm và nhãn máy rút gọn (docs/events.md).
 */
class Measurement extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-chart-bar';

    protected static ?int $navigationSort = 20;

    protected static ?string $slug = 'measurement';

    protected static string $view = 'filament.pages.measurement';

    public static function getNavigationLabel(): string
    {
        return __('admin.measurement.nav');
    }

    public function getTitle(): string
    {
        return __('admin.measurement.title');
    }

    public function getSubheading(): ?string
    {
        return __('admin.measurement.subheading');
    }

    /** @return array<string, mixed> */
    protected function getViewData(): array
    {
        return [
            'report' => app(BuildEventsReport::class)->handle(),
            'counted' => BuildEventsReport::COUNTED,
            'names' => array_map(fn (EventName $name): string => $name->value, BuildEventsReport::COUNTED),
        ];
    }
}
