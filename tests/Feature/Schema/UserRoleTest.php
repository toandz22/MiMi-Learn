<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;

test('tài khoản mới mặc định là cô giáo', function () {
    $user = User::create(['name' => 'Cô A', 'email' => 'a@example.com', 'password' => 'secret-pass-1']);

    expect($user->fresh()->role)->toBe(UserRole::Teacher)
        ->and($user->fresh()->isTeacher())->toBeTrue()
        ->and($user->fresh()->isAdmin())->toBeFalse();
});

test('không tự nâng quyền admin qua gán hàng loạt (form đăng ký)', function () {
    $user = User::create([
        'name' => 'Kẻ xấu',
        'email' => 'x@example.com',
        'password' => 'secret-pass-1',
        'role' => 'admin',
        'locked_at' => null,
    ]);

    expect($user->fresh()->role)->toBe(UserRole::Teacher);
});

test('admin tạo bằng factory state hoặc gán tường minh', function () {
    expect(User::factory()->admin()->create()->isAdmin())->toBeTrue();

    $user = User::factory()->create();
    $user->forceFill(['role' => UserRole::Admin])->save();

    expect($user->fresh()->isAdmin())->toBeTrue();
});

test('chỉ có hai vai trò: teacher và admin', function () {
    expect(array_map(fn (UserRole $role) => $role->value, UserRole::cases()))->toBe(['teacher', 'admin']);
});
