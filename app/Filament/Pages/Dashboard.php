<?php

declare(strict_types=1);

namespace App\Filament\Pages;

use App\Filament\Widgets\AdminStats;
use App\Filament\Widgets\AdminTodoList;
use Filament\Pages\Dashboard as BaseDashboard;

/** I1. Admin: tổng quan. */
class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    public static function getNavigationLabel(): string
    {
        return __('admin.dashboard.nav');
    }

    public function getTitle(): string
    {
        return __('admin.dashboard.title');
    }

    public function getSubheading(): ?string
    {
        return __('admin.dashboard.subheading');
    }

    public function getWidgets(): array
    {
        return [AdminStats::class, AdminTodoList::class];
    }

    public function getColumns(): int|string|array
    {
        return 1;
    }
}
