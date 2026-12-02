<?php

declare(strict_types=1);

namespace App\Filament\Resources\WordResource\Pages;

use App\Enums\AgeBand;
use App\Enums\WordStatus;
use App\Filament\Resources\WordResource;
use Filament\Actions;
use Filament\Resources\Components\Tab;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Database\Eloquent\Builder;

/** I2. Admin: ngân hàng từ vựng. */
class ListWords extends ListRecords
{
    protected static string $resource = WordResource::class;

    public function getTitle(): string
    {
        return __('admin.words.title');
    }

    public function getSubheading(): ?string
    {
        return __('admin.words.subheading');
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make()->label(__('admin.words.create')),
        ];
    }

    /** Chip lọc: Tất cả, ba nhóm tuổi, Chờ duyệt ảnh. */
    public function getTabs(): array
    {
        $tabs = ['all' => Tab::make(__('admin.words.tabs.all'))];

        foreach (AgeBand::cases() as $band) {
            $tabs[$band->value] = Tab::make(__("admin.words.tabs.{$band->value}"))
                ->modifyQueryUsing(fn (Builder $query): Builder => $query->whereJsonContains('age_bands', $band->value));
        }

        $tabs['pending'] = Tab::make(__('admin.words.tabs.pending'))
            ->modifyQueryUsing(fn (Builder $query): Builder => $query->where('status', WordStatus::PendingReview));

        return $tabs;
    }
}
