<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\PlayMode;
use App\Models\Assignment;
use App\Models\Attempt;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Attempt> */
class AttemptFactory extends Factory
{
    /**
     * activity_snapshot_id luôn lấy từ assignment, nên luôn khớp (DB cũng ép điều này).
     * Học sinh mặc định cùng lớp với assignment.
     */
    public function definition(): array
    {
        return [
            'assignment_id' => Assignment::factory(),
            'activity_snapshot_id' => fn (array $attributes) => Assignment::query()
                ->findOrFail($attributes['assignment_id'])
                ->activity_snapshot_id,
            'student_id' => fn (array $attributes) => Student::factory()->create([
                'classroom_id' => Assignment::query()->findOrFail($attributes['assignment_id'])->classroom_id,
            ])->id,
            'play_mode' => PlayMode::ParentLink,
            'started_at' => now()->subMinutes(5),
            'finished_at' => now(),
            'score' => 8,
            'total' => 10,
            'duration_sec' => 300,
            'idempotency_key' => (string) Str::uuid(),
        ];
    }
}
