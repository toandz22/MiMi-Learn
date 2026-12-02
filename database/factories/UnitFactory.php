<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Unit> */
class UnitFactory extends Factory
{
    public function definition(): array
    {
        return [
            'owner_id' => null,
            'curriculum' => 'Giáo trình mẫu',
            'name' => 'Unit '.fake()->numberBetween(1, 12),
            'sort_order' => fake()->numberBetween(0, 12),
        ];
    }
}
