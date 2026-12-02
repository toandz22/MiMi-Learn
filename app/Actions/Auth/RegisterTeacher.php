<?php

declare(strict_types=1);

namespace App\Actions\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Events\Registered;

/**
 * Tạo tài khoản cho cô giáo ở trang đăng ký công khai.
 * Vai trò luôn là `teacher`, đặt tường minh tại đây (không đọc từ request).
 * Admin KHÔNG tạo ở đây: dùng seeder hoặc `php artisan admin:create`.
 */
class RegisterTeacher
{
    /**
     * @param  array{name: string, email: string, password: string, school?: string|null}  $data
     */
    public function handle(array $data): User
    {
        $user = new User([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'], // cast `hashed` tự băm
            'school' => filled($data['school'] ?? null) ? $data['school'] : null,
        ]);
        $user->role = UserRole::Teacher;
        $user->save();

        // Sự kiện này kích hoạt email xác nhận (User implements MustVerifyEmail).
        event(new Registered($user));

        return $user;
    }
}
