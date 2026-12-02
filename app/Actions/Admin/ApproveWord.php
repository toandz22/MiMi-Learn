<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Exceptions\ImageNotPublishable;
use App\Models\Word;

/**
 * "Duyệt và công khai" (màn I3). RÀNG BUỘC: không công khai hình thiếu giấy phép rõ ràng.
 * Mọi đường đưa từ sang `approved` (nút Duyệt, đổi select Trạng thái rồi Lưu) đều đi qua đây.
 */
class ApproveWord
{
    /**
     * Lý do từ này chưa công khai được (đã dịch, hiển thị thẳng cho admin). Rỗng = công khai được.
     *
     * @return list<string>
     */
    public function problems(Word $word): array
    {
        $word->load('media.license');
        $image = $word->primaryImage();

        if ($image === null) {
            return [__('admin.problems.no_image')];
        }

        return array_map(
            fn (string $code): string => __("admin.license_problem.{$code}"),
            $image->license->clarityProblems(),
        );
    }

    /**
     * @param  bool  $stampChecked  Ghi lúc kiểm tra giấy phép (checked_at). Tắt khi chỉ sửa chữ của từ đã duyệt.
     *
     * @throws ImageNotPublishable
     */
    public function handle(Word $word, bool $stampChecked = true): Word
    {
        $problems = $this->problems($word);

        if ($problems !== []) {
            throw new ImageNotPublishable($problems);
        }

        if ($stampChecked) {
            $word->primaryImage()?->license->forceFill(['checked_at' => now()])->save();
        }

        $word->forceFill([
            'status' => WordStatus::Approved,
            'visibility' => WordVisibility::Shared,
            'image_rejection_reason' => null,
        ])->save();

        return $word;
    }
}
