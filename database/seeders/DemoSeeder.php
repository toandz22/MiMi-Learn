<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\AgeBand;
use App\Enums\UserRole;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Dữ liệu demo: 1 admin, 1 cô giáo, 1 lớp, 10 bé (CHỈ biệt danh).
 * Tài khoản demo dùng mật khẩu đoán được, nên KHÔNG BAO GIỜ chạy ở production.
 */
class DemoSeeder extends Seeder
{
    public const DEMO_PASSWORD = 'password';

    /** Biệt danh giả. Không dùng tên thật của bé nào. */
    private const NICKNAMES = ['Bin', 'Bơ', 'Cún', 'Su', 'Na', 'Mít', 'Nấm', 'Xíu', 'Tôm', 'Kem'];

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('DemoSeeder tạo tài khoản mật khẩu yếu, không được chạy ở production.');
        }

        DB::transaction(function (): void {
            $this->demoUser('admin@mimi.test', 'Quản trị viên demo', UserRole::Admin);
            $teacher = $this->demoUser('teacher@mimi.test', 'Cô giáo demo', UserRole::Teacher);

            $classroom = Classroom::firstOrCreate(
                ['teacher_id' => $teacher->id, 'name' => 'Lớp Chồi 1'],
                ['age_band' => AgeBand::Age5To7],
            );

            foreach (self::NICKNAMES as $i => $nickname) {
                $classroom->students()->firstOrCreate(
                    ['code' => sprintf('A%02d', $i + 1)],
                    ['display_name' => $nickname],
                );
            }
        });
    }

    /** `role` không gán hàng loạt được, nên gán tường minh bằng forceFill. */
    private function demoUser(string $email, string $name, UserRole $role): User
    {
        $user = User::firstOrNew(['email' => $email]);
        $user->forceFill([
            'name' => $name,
            'password' => self::DEMO_PASSWORD,
            'role' => $role,
            'email_verified_at' => now(),
            // Tài khoản demo vào thẳng tổng quan, không qua màn làm quen (A5).
            'onboarded_at' => now(),
        ])->save();

        return $user;
    }
}
