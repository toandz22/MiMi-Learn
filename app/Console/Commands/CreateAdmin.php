<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

use function Laravel\Prompts\password;

/**
 * Tạo tài khoản quản trị viên. Admin KHÔNG đăng ký được ở trang cô giáo, chỉ tạo bằng lệnh này hoặc seeder.
 *
 *   php artisan admin:create admin@example.com --name="Tên admin"
 *
 * Mật khẩu được hỏi ở dòng lệnh (không hiện trên màn hình, không lưu vào lịch sử shell).
 */
class CreateAdmin extends Command
{
    protected $signature = 'admin:create
        {email : Email của quản trị viên}
        {--name= : Tên hiển thị (mặc định: phần trước dấu @)}';

    protected $description = 'Tạo tài khoản quản trị viên (admin). Mật khẩu được hỏi ở dòng lệnh.';

    public function handle(): int
    {
        $email = mb_strtolower(trim((string) $this->argument('email')));
        $name = trim((string) ($this->option('name') ?: strstr($email, '@', true)));

        $validator = Validator::make(
            ['email' => $email, 'name' => $name],
            ['email' => ['required', 'email', 'max:255', 'unique:'.User::class], 'name' => ['required', 'string', 'max:255']],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->components->error($error);
            }

            return self::FAILURE;
        }

        $plain = password(label: 'Mật khẩu (ít nhất 8 ký tự)', validate: fn (string $value): ?string => Validator::make(
            ['password' => $value],
            ['password' => ['required', Password::min(8)]],
        )->errors()->first('password') ?: null);

        $user = new User(['name' => $name, 'email' => $email, 'password' => $plain]);
        $user->role = UserRole::Admin;
        $user->email_verified_at = now();
        $user->save();

        $this->components->info("Đã tạo admin {$email}.");

        return self::SUCCESS;
    }
}
