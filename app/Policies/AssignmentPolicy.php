<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Assignment;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Cô chỉ thấy và thu hồi bài giao cho lớp của mình. Bài giao của cô khác trả 404 (không lộ là có tồn tại).
 * Bé và phụ huynh không đi qua policy này: họ vào bằng token ở `/play/{token}`.
 */
class AssignmentPolicy
{
    public function view(User $user, Assignment $assignment): Response
    {
        return $this->owns($user, $assignment);
    }

    public function revoke(User $user, Assignment $assignment): Response
    {
        return $this->owns($user, $assignment);
    }

    private function owns(User $user, Assignment $assignment): Response
    {
        return $assignment->classroom->teacher_id === $user->getKey() ? Response::allow() : Response::denyAsNotFound();
    }
}
