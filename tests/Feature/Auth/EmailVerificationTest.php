<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;

test('màn kiểm tra email hiển thị email của cô', function () {
    $user = User::factory()->unverified()->create(['email' => 'co.mai@example.com']);

    $this->actingAs($user)->get('/verify-email')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/verify-email')
            ->where('email', 'co.mai@example.com'));
});

test('bấm link trong email thì xác nhận được email', function () {
    $user = User::factory()->unverified()->create();
    Event::fake([Verified::class]);

    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->id,
        'hash' => sha1($user->email),
    ]);

    $this->actingAs($user)->get($url)
        ->assertRedirect(route('dashboard', absolute: false).'?verified=1');

    Event::assertDispatched(Verified::class);
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('link xác nhận sai mã băm thì không xác nhận', function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->id,
        'hash' => sha1('email-khac@example.com'),
    ]);

    $this->actingAs($user)->get($url)->assertForbidden();

    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

test('link xác nhận hết hạn thì không dùng được', function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute('verification.verify', now()->subMinute(), [
        'id' => $user->id,
        'hash' => sha1($user->email),
    ]);

    $this->actingAs($user)->get($url)->assertForbidden();

    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

test('có nút gửi lại email xác nhận', function () {
    Notification::fake();
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->from('/verify-email')->post('/email/verification-notification')
        ->assertRedirect('/verify-email')
        ->assertSessionHas('status', 'verification-link-sent');

    Notification::assertSentTo($user, VerifyEmail::class);
});

test('gửi lại email xác nhận bị giới hạn tốc độ', function () {
    Notification::fake();
    $user = User::factory()->unverified()->create();

    foreach (range(1, 6) as $ignored) {
        $this->actingAs($user)->post('/email/verification-notification')->assertRedirect();
    }

    $this->actingAs($user)->post('/email/verification-notification')->assertStatus(429);
});

test('cô đã xác nhận rồi thì không gửi lại nữa', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->actingAs($user)->post('/email/verification-notification')
        ->assertRedirect(route('dashboard', absolute: false));

    Notification::assertNothingSent();
});

test('email thật được gửi bằng tiếng Việt, có link xác nhận ký sẵn', function () {
    $user = User::factory()->unverified()->create(['name' => 'Cô Mai']);

    $mail = (new VerifyEmail)->toMail($user);

    expect($mail->subject)->toBe('Xác nhận email của cô')
        ->and($mail->actionText)->toBe('Xác nhận email của cô')
        ->and($mail->actionUrl)->toContain('/verify-email/'.$user->id.'/')
        ->and($mail->actionUrl)->toContain('signature=');
});
