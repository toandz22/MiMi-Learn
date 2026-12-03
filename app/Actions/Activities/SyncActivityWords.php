<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Models\Activity;
use App\Models\User;
use App\Support\Activities\GameCatalog;
use Illuminate\Support\Facades\DB;

/**
 * Đổi bộ từ của bài (bước "1. Nội dung" mở lại từ D6). Thay hẳn danh sách theo thứ tự mới, rồi bỏ khỏi chuỗi
 * các trò không còn hợp bộ từ mới (ví dụ Ghép cặp khi chỉ còn 2 từ). Bản chụp đã xuất bản không đổi (nguyên tắc 2).
 */
class SyncActivityWords
{
    public function __construct(private readonly ResolveWords $resolve) {}

    /**
     * @param  list<int>  $wordIds
     */
    public function handle(Activity $activity, User $teacher, array $wordIds): Activity
    {
        $words = collect($this->resolve->handle($teacher, $wordIds));

        DB::transaction(function () use ($activity, $words): void {
            $activity->words()->sync($words->values()->mapWithKeys(
                fn ($word, int $position): array => [$word->getKey() => ['position' => $position + 1]],
            )->all());

            $activity->forceFill(['games' => GameCatalog::playable($words, $activity->default_accent, $activity->games)])->save();
            $activity->touch();
        });

        return $activity->unsetRelation('words');
    }
}
