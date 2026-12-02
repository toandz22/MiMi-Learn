<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Enums\WordStatus;
use App\Models\Word;
use Illuminate\Validation\ValidationException;

/** "Từ chối hình" (màn I3): bắt buộc ghi lý do, từ trở về `needs_fix`. */
class RejectWordImage
{
    public function handle(Word $word, string $reason): Word
    {
        $reason = trim($reason);

        if (mb_strlen($reason) < 3) {
            throw ValidationException::withMessages(['reason' => __('admin.reject.reason_required')]);
        }

        $word->forceFill([
            'status' => WordStatus::NeedsFix,
            'image_rejection_reason' => $reason,
        ])->save();

        return $word;
    }
}
