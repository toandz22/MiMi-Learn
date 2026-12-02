<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\AgeBand;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Classroom> */
class ClassroomFactory extends Factory
{
    public function definition(): array
    {
        return [
            'teacher_id' => User::factory(),
            'name' => 'Lớp mẫu '.fake()->numberBetween(1, 9),
            'age_band' => AgeBand::Age5To7,
            'archived_at' => null,
        ];
    }
}
