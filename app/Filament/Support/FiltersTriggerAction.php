<?php

declare(strict_types=1);

namespace App\Filament\Support;

use Closure;
use Filament\Support\Facades\FilamentIcon;
use Filament\Tables\Actions\Action;
use Filament\Tables\Table;

/**
 * Nút phễu (mở bộ lọc) không hiện huy hiệu "0" khi chưa bật bộ lọc nào.
 * Filament luôn gắn số bộ lọc đang bật vào nút và `filled(0)` là true nên mặc định vẫn vẽ ra "0".
 * Ô tìm kiếm không phải bộ lọc nên không được tính vào số này.
 */
class FiltersTriggerAction extends Action
{
    public function badge(string|int|float|Closure|null $badge = null): static
    {
        return parent::badge($badge === 0 || $badge === '0' ? null : $badge);
    }

    /** Dùng trong `Table::filtersTriggerAction()`: dựng lại nút mặc định của Filament với lớp này. */
    public static function forTable(Table $table): static
    {
        return static::make('openFilters')
            ->label(__('filament-tables::table.actions.filter.label'))
            ->iconButton()
            ->icon(FilamentIcon::resolve('tables::actions.filter') ?? 'heroicon-m-funnel')
            ->color('gray')
            ->livewireClickHandlerEnabled(false)
            ->modalSubmitAction(false)
            ->extraModalFooterActions([
                $table->getFiltersApplyAction()->close(),
                Action::make('resetFilters')
                    ->label(__('filament-tables::table.filters.actions.reset.label'))
                    ->color('danger')
                    ->action('resetTableFiltersForm')
                    ->button(),
            ])
            ->modalCancelActionLabel(__('filament::components/modal.actions.close.label'))
            ->table($table);
    }
}
