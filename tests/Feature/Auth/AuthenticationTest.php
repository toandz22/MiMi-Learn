<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

test('màn đăng nhập hiển thị', function () {
    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/login'));
});

test('cô đăng nhập đúng thì vào được', function () {
    $user = User::factory()->create();

    $this->post('/login', ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route('dashboard', absolute: false));

    $this->assertAuthenticatedAs($user);
});

test('email viết hoa vẫn đăng nhập được', function () {
    $user = User::factory()->create(['email' => 'co.lan@example.com']);

    $this->post('/login', ['email' => ' Co.Lan@Example.com ', 'password' => 'password']);

    $this->assertAuthenticatedAs($user);
});

test('đăng nhập sai mật khẩu thì không vào được', function () {
    $user = User::factory()->create();

    $this->post('/login', ['email' => $user->email, 'password' => 'sai-mat-khau'])
        ->assertSessionHasErrors(['email' => __('auth.failed')]);

    $this->assertGuest();
});

test('sai mật khẩu và email không tồn tại cho CÙNG một thông báo (không lộ email có tồn tại)', function () {
    $user = User::factory()->create();

    $saiMatKhau = $this->post('/login', ['email' => $user->email, 'password' => 'sai-mat-khau'])
        ->assertSessionHasErrors('email')
        ->getSession()->get('errors')->get('email');

    $khongTonTai = $this->post('/login', ['email' => 'khong.co@example.com', 'password' => 'sai-mat-khau'])
        ->assertSessionHasErrors('email')
        ->getSession()->get('errors')->get('email');

    expect($saiMatKhau)->toBe($khongTonTai)->toBe([__('auth.failed')]);
});

test('chưa xác nhận email vẫn đăng nhập được nhưng bị chuyển tới màn xác nhận', function () {
    $user = User::factory()->unverified()->create();

    $this->post('/login', ['email' => $user->email, 'password' => 'password']);
    $this->assertAuthenticatedAs($user);

    $this->get('/dashboard')->assertRedirect(route('verification.notice', absolute: false));
});

test('admin không đăng nhập được ở trang của cô (thông báo giống sai mật khẩu)', function () {
    $admin = User::factory()->admin()->create();

    $this->post('/login', ['email' => $admin->email, 'password' => 'password'])
        ->assertSessionHasErrors(['email' => __('auth.failed')]);

    $this->assertGuest();
});

test('cô bị khóa không đăng nhập được; nhập đúng mật khẩu thì được báo bị khóa', function () {
    $user = User::factory()->create(['locked_at' => now()]);

    $this->post('/login', ['email' => $user->email, 'password' => 'sai-mat-khau'])
        ->assertSessionHasErrors(['email' => __('auth.failed')]);

    $this->post('/login', ['email' => $user->email, 'password' => 'password'])
        ->assertSessionHasErrors(['email' => __('auth.locked')]);

    $this->assertGuest();
});

test('ghi nhớ đăng nhập thì đặt cookie "nhớ tôi"', function () {
    $user = User::factory()->create();

    $response = $this->post('/login', ['email' => $user->email, 'password' => 'password', 'remember' => true]);

    $this->assertAuthenticated();
    $response->assertCookie(Auth::guard('web')->getRecallerName());
});

test('không tích ghi nhớ thì không đặt cookie "nhớ tôi"', function () {
    $user = User::factory()->create();

    $response = $this->post('/login', ['email' => $user->email, 'password' => 'password']);

    $response->assertCookieMissing(Auth::guard('web')->getRecallerName());
});

test('sai quá 5 lần thì bị khóa tạm, kể cả khi sau đó nhập đúng', function () {
    Event::fake([Lockout::class]);
    $user = User::factory()->create();

    foreach (range(1, 5) as $ignored) {
        $this->post('/login', ['email' => $user->email, 'password' => 'sai-mat-khau'])
            ->assertSessionHasErrors(['email' => __('auth.failed')]);
    }

    $response = $this->post('/login', ['email' => $user->email, 'password' => 'password']);

    $response->assertSessionHasErrors('email');
    expect(session('errors')->first('email'))->toContain('giây');
    $this->assertGuest();
    Event::assertDispatched(Lockout::class);
});

test('rate limit áp dụng giống hệt cho email không tồn tại (không lộ email)', function () {
    foreach (range(1, 5) as $ignored) {
        $this->post('/login', ['email' => 'khong.co@example.com', 'password' => 'x']);
    }

    $this->post('/login', ['email' => 'khong.co@example.com', 'password' => 'x'])
        ->assertSessionHasErrors('email');

    expect(session('errors')->first('email'))->toContain('giây');
});

test('một IP thử quá nhiều email khác nhau cũng bị chặn', function () {
    foreach (range(1, 20) as $i) {
        $this->post('/login', ['email' => "khong.co{$i}@example.com", 'password' => 'x']);
    }

    $user = User::factory()->create();

    $this->post('/login', ['email' => $user->email, 'password' => 'password']);

    expect(session('errors')->first('email'))->toContain('giây');
    $this->assertGuest();
});

test('đăng nhập đúng thì xóa bộ đếm lần sai của email đó', function () {
    $user = User::factory()->create();

    foreach (range(1, 4) as $ignored) {
        $this->post('/login', ['email' => $user->email, 'password' => 'sai-mat-khau']);
    }
    $this->post('/login', ['email' => $user->email, 'password' => 'password']);
    $this->assertAuthenticated();

    expect(RateLimiter::attempts('login:'.$user->email.'|127.0.0.1'))->toBe(0);
});

test('cô đăng xuất được', function () {
    $this->actingAs(User::factory()->create())->post('/logout')->assertRedirect('/');

    $this->assertGuest();
});
