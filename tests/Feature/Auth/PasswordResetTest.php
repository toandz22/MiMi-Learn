<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;

test('màn quên mật khẩu hiển thị', function () {
    $this->get('/forgot-password')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/forgot-password'));
});

test('cô yêu cầu link thì nhận được email đặt lại mật khẩu', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email])
        ->assertSessionHas('status', __('passwords.sent'));

    Notification::assertSentTo($user, ResetPassword::class);
});

test('email không tồn tại: phản hồi y hệt và không gửi email (không lộ email có tồn tại)', function () {
    Notification::fake();
    $user = User::factory()->create();

    $co = $this->post('/forgot-password', ['email' => $user->email]);
    $khong = $this->post('/forgot-password', ['email' => 'khong.co@example.com']);

    $co->assertSessionHasNoErrors();
    $khong->assertSessionHasNoErrors()->assertSessionHas('status', __('passwords.sent'));
    expect($khong->getStatusCode())->toBe($co->getStatusCode());
    Notification::assertSentTimes(ResetPassword::class, 1);
});

test('email gửi đi bằng tiếng Việt và có link đặt lại', function () {
    $user = User::factory()->create();

    $mail = (new ResetPassword('token-abc'))->toMail($user);

    expect($mail->subject)->toBe('Đặt lại mật khẩu Mimi Learn')
        ->and($mail->actionText)->toBe('Đặt lại mật khẩu')
        ->and($mail->actionUrl)->toContain('/reset-password/token-abc')
        ->and($mail->introLines[1] ?? $mail->outroLines[0])->toContain('phút');
});

test('yêu cầu link quá nhiều lần cho một email thì bị chặn', function () {
    Notification::fake();
    $user = User::factory()->create();

    foreach (range(1, 3) as $ignored) {
        $this->post('/forgot-password', ['email' => $user->email])->assertSessionHasNoErrors();
    }

    $this->post('/forgot-password', ['email' => $user->email])->assertSessionHasErrors('email');
    expect(session('errors')->first('email'))->toContain('giây');
});

test('giới hạn yêu cầu link cũng áp dụng với email không tồn tại (cùng thông báo)', function () {
    foreach (range(1, 3) as $ignored) {
        $this->post('/forgot-password', ['email' => 'khong.co@example.com']);
    }

    $this->post('/forgot-password', ['email' => 'khong.co@example.com'])->assertSessionHasErrors('email');
    expect(session('errors')->first('email'))->toContain('giây');
});

test('một IP gửi quá nhiều yêu cầu cho nhiều email khác nhau thì bị chặn', function () {
    Notification::fake();

    foreach (range(1, 10) as $i) {
        $this->post('/forgot-password', ['email' => "co{$i}@example.com"])->assertSessionHasNoErrors();
    }

    $this->post('/forgot-password', ['email' => 'co11@example.com'])->assertSessionHasErrors('email');
});

test('màn đặt mật khẩu mới hiển thị khi mở link trong email', function () {
    $this->get('/reset-password/token-abc?email=co.lan@example.com')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/reset-password')
            ->where('token', 'token-abc')
            ->where('email', 'co.lan@example.com'));
});

test('đặt lại mật khẩu bằng link trong email, rồi đăng nhập bằng mật khẩu mới', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
        $this->get('/reset-password/'.$notification->token.'?email='.urlencode($user->email))->assertOk();

        $this->post('/reset-password', [
            'token' => $notification->token,
            'email' => $user->email,
            'password' => 'mat-khau-moi-1',
            'password_confirmation' => 'mat-khau-moi-1',
        ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login', absolute: false))
            ->assertSessionHas('status', __('passwords.reset'));

        return true;
    });

    $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->post('/login', ['email' => $user->email, 'password' => 'mat-khau-moi-1']);
    $this->assertAuthenticatedAs($user);
});

test('link đặt lại chỉ dùng được một lần', function () {
    $user = User::factory()->create();
    $token = Password::createToken($user);
    $payload = ['token' => $token, 'email' => $user->email, 'password' => 'mat-khau-moi-1', 'password_confirmation' => 'mat-khau-moi-1'];

    $this->post('/reset-password', $payload)->assertSessionHasNoErrors();
    $this->post('/reset-password', $payload)->assertSessionHasErrors('email');
});

test('đặt lại mật khẩu qua email cũng xác nhận email cho cô chưa xác nhận', function () {
    $user = User::factory()->unverified()->create();
    $token = Password::createToken($user);

    $this->post('/reset-password', [
        'token' => $token,
        'email' => $user->email,
        'password' => 'mat-khau-moi-1',
        'password_confirmation' => 'mat-khau-moi-1',
    ])->assertSessionHasNoErrors();

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('link sai và email không tồn tại cho CÙNG một thông báo (không lộ email có tồn tại)', function () {
    $user = User::factory()->create();

    $tokenSai = $this->post('/reset-password', [
        'token' => 'token-sai',
        'email' => $user->email,
        'password' => 'mat-khau-moi-1',
        'password_confirmation' => 'mat-khau-moi-1',
    ])->assertSessionHasErrors('email')->getSession()->get('errors')->get('email');

    $emailLa = $this->post('/reset-password', [
        'token' => 'token-sai',
        'email' => 'khong.co@example.com',
        'password' => 'mat-khau-moi-1',
        'password_confirmation' => 'mat-khau-moi-1',
    ])->assertSessionHasErrors('email')->getSession()->get('errors')->get('email');

    expect($tokenSai)->toBe($emailLa)->toBe([__('passwords.token')]);
    expect($user->fresh()->getAuthPassword())->toBe($user->getAuthPassword());
});

test('mật khẩu mới phải từ 8 ký tự và nhập lại khớp', function () {
    $user = User::factory()->create();
    $token = Password::createToken($user);

    $this->post('/reset-password', ['token' => $token, 'email' => $user->email, 'password' => '1234567', 'password_confirmation' => '1234567'])
        ->assertSessionHasErrors('password');

    $this->post('/reset-password', ['token' => $token, 'email' => $user->email, 'password' => 'mat-khau-moi-1', 'password_confirmation' => 'khac'])
        ->assertSessionHasErrors('password');
});
