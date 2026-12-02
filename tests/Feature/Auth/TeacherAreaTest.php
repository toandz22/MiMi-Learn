<?php

declare(strict_types=1);

use App\Models\User;

test('cô chưa xác nhận email bị chặn khỏi khu vực của cô, chuyển tới màn xác nhận', function (string $path) {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->get($path)->assertRedirect(route('verification.notice', absolute: false));
})->with(['dashboard', 'settings/profile', 'settings/password', 'settings/appearance']);

test('khách chưa đăng nhập bị chuyển về đăng nhập', function () {
    $this->get('/dashboard')->assertRedirect(route('login', absolute: false));
});

test('cô đã xác nhận email vào được khu vực của cô', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/dashboard')->assertOk();
    $this->actingAs($user)->get('/settings/profile')->assertOk();
});

test('admin không vào được khu vực của cô (admin có panel riêng)', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/dashboard')->assertForbidden();
});

test('cô bị khóa đang có phiên đăng nhập thì bị đăng xuất', function () {
    $user = User::factory()->create(['locked_at' => now()]);

    $this->actingAs($user)->get('/dashboard')->assertRedirect(route('login', absolute: false));

    $this->assertGuest();
});

test('đổi email trong cài đặt thì phải xác nhận lại', function () {
    $user = User::factory()->create(['email' => 'cu@example.com']);

    $this->actingAs($user)->patch('/settings/profile', ['name' => $user->name, 'email' => 'moi@example.com']);

    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
    $this->actingAs($user->fresh())->get('/dashboard')->assertRedirect(route('verification.notice', absolute: false));
});
