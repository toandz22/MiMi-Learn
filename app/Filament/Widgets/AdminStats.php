<?php

declare(strict_types=1);

namespace App\Filament\Widgets;

use App\Enums\UserRole;
use App\Enums\WordStatus;
use App\Filament\Resources\WordResource;
use App\Models\User;
use App\Models\Word;
use Filament\Widgets\Widget;

/**
 * I1: năm thẻ số như thiết kế. "Bài thư viện chờ duyệt" và "Báo cáo nội dung" thuộc Phase 3 (chưa có bảng)
 * nên luôn hiện 0 kèm ghi chú; ba thẻ còn lại đếm thật.
 */
class AdminStats extends Widget
{
    protected static string $view = 'filament.widgets.admin-stats';

    protected static ?int $sort = 1;

    protected int|string|array $columnSpan = 'full';

    /** @return list<array{label: string, value: int, url: ?string, note: ?string}> */
    public function getCards(): array
    {
        $soon = __('admin.dashboard.stats.soon');

        return [
            [
                'label' => __('admin.dashboard.stats.pending_images'),
                'value' => self::pendingImages(),
                'url' => WordResource::getUrl('index', ['activeTab' => 'pending']),
                'note' => null,
            ],
            ['label' => __('admin.dashboard.stats.library_pending'), 'value' => 0, 'url' => null, 'note' => $soon],
            ['label' => __('admin.dashboard.stats.reports'), 'value' => 0, 'url' => null, 'note' => $soon],
            [
                'label' => __('admin.dashboard.stats.no_voice'),
                'value' => self::wordsWithoutVoice(),
                'url' => WordResource::getUrl('index', ['tableFilters' => ['no_voice' => ['isActive' => true]]]),
                'note' => null,
            ],
            [
                'label' => __('admin.dashboard.stats.new_teachers'),
                'value' => self::newTeachersThisWeek(),
                'url' => null,
                'note' => null,
            ],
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
