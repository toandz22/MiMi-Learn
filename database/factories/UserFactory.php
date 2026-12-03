<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => UserRole::Teacher,
            // Mặc định đã làm quen (A5) để test các màn khác không bị chuyển hướng; dùng ->notOnboarded() để thử luồng mới.
            'onboarded_at' => now(),
        ];
    }

    /** Quản trị viên. Chỉ dùng trong seeder và test: role không gán hàng loạt được. */
    public function admin(): static
    {
        return $this->state(fn () => ['role' => UserRole::Admin]);
    }

    /** Cô mới đăng ký, chưa đi qua màn làm quen (A5). */
    public function notOnboarded(): static
    {
        return $this->state(fn () => ['onboarded_at' => null, 'preferred_age_bands' => null]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
