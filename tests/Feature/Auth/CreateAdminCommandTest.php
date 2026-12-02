<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;

test('lệnh admin:create tạo tài khoản admin đã xác nhận email', function () {
    $this->artisan('admin:create', ['email' => 'Quan.Tri@example.com', '--name' => 'Quản trị viên'])
        ->expectsQuestion('Mật khẩu (ít nhất 8 ký tự)', 'mat-khau-admin-1')
        ->expectsOutputToContain('Đã tạo admin quan.tri@example.com')
        ->assertSuccessful();

    $admin = User::firstWhere('email', 'quan.tri@example.com');

    expect($admin->role)->toBe(UserRole::Admin)
        ->and($admin->name)->toBe('Quản trị viên')
        ->and($admin->hasVerifiedEmail())->toBeTrue()
        ->and($admin->password)->not->toBe('mat-khau-admin-1');
});

test('lệnh admin:create từ chối email đã có', function () {
    User::factory()->create(['email' => 'co@example.com']);

    $this->artisan('admin:create', ['email' => 'co@example.com'])->assertFailed();

    expect(User::count())->toBe(1);
});

test('lệnh admin:create từ chối email sai dạng', function () {
    $this->artisan('admin:create', ['email' => 'khong-phai-email'])->assertFailed();

    expect(User::count())->toBe(0);
});
