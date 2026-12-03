<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\WordStatus;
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

    /** Mọi cô đã đăng nhập (route đã chặn tài khoản khác vai trò) đều thêm được từ riêng. */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Cô sửa từ riêng (C6). Cố ý KHÔNG đặt tên `update`: Filament (admin, từ chung) tự gọi policy `update`
     * của model, và quy tắc "chỉ chủ từ" sẽ khóa admin khỏi từ chung.
     *
     * Chỉ chủ từ mới sửa được. Từ chung đang xem được thì 403 (cô dùng "Sửa từ này" để nhân bản);
     * từ riêng của cô khác hoặc từ ẩn thì 404, không lộ là có tồn tại.
     */
    public function editOwn(User $user, Word $word): Response
    {
        if ($word->owner_id !== null && $word->owner_id === $user->getKey()) {
            return $word->status === WordStatus::Hidden ? Response::denyAsNotFound() : Response::allow();
        }

        return $this->view($user, $word)->allowed() ? Response::deny() : Response::denyAsNotFound();
    }
}
