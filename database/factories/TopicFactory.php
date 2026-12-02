<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Topic;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Topic> */
class TopicFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'slug' => str($name)->slug()->toString(),
            'name_vi' => 'Chủ đề '.$name,
            'name_en' => ucfirst($name),
            'sort_order' => fake()->numberBetween(0, 20),
        ];
    }
}
