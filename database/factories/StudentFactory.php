<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Classroom;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Student> */
class StudentFactory extends Factory
{
    /** Chỉ biệt danh giả. Không bao giờ sinh họ tên thật (fake()->name()). */
    public function definition(): array
    {
        return [
            'classroom_id' => Classroom::factory(),
            'display_name' => fake()->randomElement(['Bin', 'Bơ', 'Cún', 'Su', 'Na', 'Mít', 'Nấm', 'Xíu', 'Tôm', 'Kem']),
            'code' => null,
            'preferred_style' => null,
            'archived_at' => null,
        ];
    }
}
