<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\ActivitySnapshot;
use App\Models\Assignment;
use App\Models\Classroom;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Assignment> */
class AssignmentFactory extends Factory
{
    /** Không đặt token ở đây: model tự sinh token ngẫu nhiên khi tạo. */
    public function definition(): array
    {
        return [
            'activity_snapshot_id' => ActivitySnapshot::factory(),
            'classroom_id' => Classroom::factory(),
            'due_at' => now()->addDays(7),
            'expires_at' => now()->addDays(14),
            'revoked_at' => null,
            'allow_replay' => true,
            'show_results_to_parent' => true,
            'zalo_message' => null,
        ];
    }

    public function revoked(): static
    {
        return $this->state(fn () => ['revoked_at' => now()]);
    }

    public function expired(): static
    {
        return $this->state(fn () => ['expires_at' => now()->subDay()]);
    }
}
