<?php

declare(strict_types=1);

use App\Filament\Pages\Dashboard;
use App\Models\User;
use Filament\Pages\Auth\Login;
use Livewire\Livewire;

test('khách chưa đăng nhập vào /admin bị chuyển tới trang đăng nhập admin', function () {
    $this->get('/admin')->assertRedirect('/admin/login');
    $this->get('/admin/words')->assertRedirect('/admin/login');
});

test('cô giáo không vào được /admin (403), kể cả khi đã đăng nhập và xác nhận email', function (string $path) {
    $teacher = User::factory()->create();

    $this->actingAs($teacher)->get($path)->assertForbidden();
})->with(['/admin', '/admin/words', '/admin/words/create']);

test('cô giáo không đăng nhập được ở trang đăng nhập admin', function () {
    $teacher = User::factory()->create(['password' => 'password']);

    Livewire::test(Login::class)
        ->set('data.email', $teacher->email)
        ->set('data.password', 'password')
        ->call('authenticate')
        ->assertHasErrors(['data.email']);

    $this->assertGuest();
});

test('admin vào được tổng quan và danh sách từ', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin')->assertOk()->assertSee(__('admin.dashboard.title'));
    $this->actingAs($admin)->get('/admin/words')->assertOk()->assertSee(__('admin.words.title'));
});

test('admin bị khóa không vào được /admin', function () {
    $admin = User::factory()->admin()->create(['locked_at' => now()]);

    $this->actingAs($admin)->get('/admin')->assertForbidden();
});

test('admin vẫn bị chặn khỏi khu vực của cô giáo', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/dashboard')->assertForbidden();
});

test('trang tổng quan là trang đầu của panel admin', function () {
    expect(Dashboard::getNavigationLabel())->toBe('Tổng quan');
});
