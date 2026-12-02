<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

function registrationPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Cô Lan',
        'email' => 'co.lan@example.com',
        'password' => 'matkhau-123',
        'school' => '',
        'terms' => true,
    ], $overrides);
}

test('màn đăng ký hiển thị', function () {
    $this->get('/register')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/register'));
});

test('cô đăng ký: có tài khoản vai trò teacher, được đăng nhập và gửi email xác nhận', function () {
    Notification::fake();

    $response = $this->post('/register', registrationPayload(['school' => 'Trường Mầm non Hoa Sen']));

    $user = User::where('email', 'co.lan@example.com')->firstOrFail();

    expect($user->role)->toBe(UserRole::Teacher)
        ->and($user->school)->toBe('Trường Mầm non Hoa Sen')
        ->and($user->email_verified_at)->toBeNull()
        ->and($user->password)->not->toBe('matkhau-123');

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('verification.notice', absolute: false));
    Notification::assertSentTo($user, VerifyEmail::class);
});

test('trường hoặc trung tâm là không bắt buộc', function () {
    Notification::fake();

    $this->post('/register', registrationPayload())->assertSessionHasNoErrors();

    expect(User::firstWhere('email', 'co.lan@example.com')->school)->toBeNull();
});

test('không ai tự đăng ký thành admin qua form (vẫn là teacher)', function () {
    Notification::fake();

    $this->post('/register', registrationPayload(['role' => 'admin', 'locked_at' => now()->toDateTimeString()]));

    $user = User::firstWhere('email', 'co.lan@example.com');

    expect($user->role)->toBe(UserRole::Teacher)
        ->and($user->isAdmin())->toBeFalse()
        ->and($user->locked_at)->toBeNull();
});

test('email viết hoa được chuẩn hóa về chữ thường', function () {
    Notification::fake();

    $this->post('/register', registrationPayload(['email' => '  Co.Lan@Example.COM ']));

    expect(User::where('email', 'co.lan@example.com')->exists())->toBeTrue();
});

test('kiểm tra dữ liệu đăng ký', function (array $overrides, string $field) {
    Notification::fake();

    $this->post('/register', registrationPayload($overrides))->assertSessionHasErrors($field);

    $this->assertGuest();
    expect(User::count())->toBe(0);
    Notification::assertNothingSent();
})->with([
    'thiếu tên' => [['name' => ''], 'name'],
    'email sai dạng' => [['email' => 'khong-phai-email'], 'email'],
    'mật khẩu dưới 8 ký tự' => [['password' => '1234567'], 'password'],
    'chưa tích đồng ý điều khoản' => [['terms' => false], 'terms'],
    'không gửi trường đồng ý' => [['terms' => null], 'terms'],
]);

test('email đã đăng ký thì không tạo trùng', function () {
    Notification::fake();
    User::factory()->create(['email' => 'co.lan@example.com']);

    $this->post('/register', registrationPayload())->assertSessionHasErrors('email');

    expect(User::count())->toBe(1);
});

test('đã đăng nhập thì không vào lại được màn đăng ký', function () {
    $this->actingAs(User::factory()->create())->get('/register')->assertRedirect();
});
