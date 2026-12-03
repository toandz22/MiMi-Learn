<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Activity;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Cô chỉ thấy và sửa bài của mình. Bài của cô khác trả 404 (không lộ là có tồn tại).
 */
class ActivityPolicy
{
    public function view(User $user, Activity $activity): Response
    {
        return $this->owns($user, $activity);
    }

    public function update(User $user, Activity $activity): Response
    {
        return $this->owns($user, $activity);
    }

    public function publish(User $user, Activity $activity): Response
    {
        return $this->owns($user, $activity);
    }

    private function owns(User $user, Activity $activity): Response
    {
        return $activity->owner_id === $user->getKey() ? Response::allow() : Response::denyAsNotFound();
    }
}
