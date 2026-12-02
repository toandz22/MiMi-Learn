<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\User;
use App\Models\Word;
use Illuminate\Auth\Access\Response;

/**
 * Cô xem được từ kho chung đã duyệt và từ riêng của mình. Từ riêng của cô khác (hoặc từ ẩn, từ chưa duyệt
 * của kho chung) trả 404, không lộ là có tồn tại. Cùng quy tắc với Word::scopeVisibleTo.
 */
class WordPolicy
{
    public function view(User $user, Word $word): Response
    {
        $visible = Word::query()->visibleTo($user)->whereKey($word->getKey())->exists();

        return $visible ? Response::allow() : Response::denyAsNotFound();
    }
}
