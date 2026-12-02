<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Cô chỉ thấy và sửa lớp của mình. Lớp của cô khác trả 404 (không lộ lớp đó có tồn tại).
 * Bé (Student) đi qua lớp: mọi route bé đều có {classroom} và ràng buộc bé thuộc lớp đó.
 */
class ClassroomPolicy
{
    public function view(User $user, Classroom $classroom): Response
    {
        return $this->owns($user, $classroom);
    }

    public function update(User $user, Classroom $classroom): Response
    {
        return $this->owns($user, $classroom);
    }

    public function delete(User $user, Classroom $classroom): Response
    {
        return $this->owns($user, $classroom);
    }

    private function owns(User $user, Classroom $classroom): Response
    {
        return $classroom->teacher_id === $user->getKey() ? Response::allow() : Response::denyAsNotFound();
    }
}
