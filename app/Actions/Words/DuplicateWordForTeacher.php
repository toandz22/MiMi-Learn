<?php

declare(strict_types=1);

namespace App\Actions\Words;

use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\User;
use App\Models\Word;
use Illuminate\Support\Facades\DB;

/**
 * "Sửa từ này" với từ chung (C2): nhân bản về "Từ của cô" để cô sửa thoải mái mà không đổi kho chung.
 * Bản sao dùng chung hình với từ gốc (cùng dòng media và giấy phép), nên không sao chép file.
 * Bấm lại thì trả về bản sao đã có (cùng từ, cùng chủ đề) thay vì tạo thêm.
 */
class DuplicateWordForTeacher
{
    public function handle(User $teacher, Word $source): Word
    {
        $existing = Word::query()
            ->where('owner_id', $teacher->getKey())
            ->where('headword', $source->headword)
            ->where('topic_id', $source->topic_id)
            ->where('status', '!=', WordStatus::Hidden->value)
            ->first();

        if ($existing !== null) {
            return $existing;
        }

        return DB::transaction(function () use ($teacher, $source): Word {
            $copy = $source->replicate(['owner_id', 'visibility', 'status', 'image_rejection_reason', 'image_state']);
            $copy->owner_id = $teacher->getKey();
            $copy->visibility = WordVisibility::Private;
            $copy->status = WordStatus::Approved;
            $copy->save();

            foreach ($source->load('media')->media as $asset) {
                $copy->media()->attach($asset->getKey(), [
                    'is_primary' => $asset->pivot->is_primary,
                    'locale' => $asset->pivot->locale,
                    'voice' => $asset->pivot->voice,
                    'speed' => $asset->pivot->speed,
                    'source' => $asset->pivot->source,
                ]);
            }

            return $copy;
        });
    }
}
