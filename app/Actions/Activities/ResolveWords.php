<?php

declare(strict_types=1);

namespace App\Actions\Activities;

use App\Models\User;
use App\Models\Word;
use Illuminate\Validation\ValidationException;

/**
 * Chuyển danh sách id từ cô gửi lên thành các từ, GIỮ thứ tự cô chọn. Chỉ nhận từ cô được thấy trong ngân hàng
 * (kho chung đã duyệt và từ riêng của cô): id của cô khác hay từ ẩn bị từ chối, không lộ là có tồn tại.
 */
class ResolveWords
{
    /**
     * @param  list<int>  $ids
     * @return list<Word> theo đúng thứ tự `$ids`, không trùng
     *
     * @throws ValidationException
     */
    public function handle(User $teacher, array $ids): array
    {
        $ids = array_values(array_unique($ids));
        $found = Word::query()->visibleTo($teacher)->with('media.license')->whereIn('id', $ids)->get()->keyBy('id');

        if ($found->count() !== count($ids)) {
            throw ValidationException::withMessages(['word_ids' => __('activities.errors.word_unavailable')]);
        }

        return array_map(fn (int $id): Word => $found[$id], $ids);
    }
}
