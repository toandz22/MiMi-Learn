<?php

declare(strict_types=1);

namespace App\Filament\Widgets;

use App\Enums\UserRole;
use App\Enums\WordStatus;
use App\Filament\Resources\WordResource;
use App\Models\User;
use App\Models\Word;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/**
 * I1: các thẻ số của Phase 1. "Bài thư viện chờ duyệt" và "Báo cáo nội dung" thuộc Phase 3
 * (chưa có bảng) nên không hiển thị.
 */
class AdminStats extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        return [
            Stat::make(__('admin.dashboard.stats.pending_images'), self::pendingImages())
                ->url(WordResource::getUrl('index', ['activeTab' => 'pending'])),
            Stat::make(__('admin.dashboard.stats.no_voice'), self::wordsWithoutVoice())
                ->url(WordResource::getUrl('index', ['tableFilters' => ['no_voice' => ['isActive' => true]]])),
            Stat::make(__('admin.dashboard.stats.new_teachers'), self::newTeachersThisWeek()),
        ];
    }

    public static function pendingImages(): int
    {
        return Word::query()->whereNull('owner_id')->where('status', WordStatus::PendingReview)->count();
    }

    public static function wordsWithoutVoice(): int
    {
        return WordResource::withoutBritishVoice(Word::query()->whereNull('owner_id'))->count();
    }

    public static function newTeachersThisWeek(): int
    {
        return User::query()->where('role', UserRole::Teacher)->where('created_at', '>=', now()->startOfWeek())->count();
    }
}
