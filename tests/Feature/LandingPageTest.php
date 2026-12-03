<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('khách xem được trang giới thiệu A1 mà không cần đăng nhập', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('welcome'));
});

test('cô đang đăng nhập vẫn xem được trang giới thiệu', function () {
    $this->actingAs(User::factory()->create())->get('/')->assertOk();
});

test('"Xem bé chơi thử" tạm trỏ tới trang Sắp có công khai', function () {
    $this->get('/demo')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('demo-soon'));
});

test('A1 không có route hay trang cho chế độ TV hoặc phòng realtime (quyết định đã chốt)', function () {
    foreach (['/tv', '/classroom-mode', '/room'] as $path) {
        $this->get($path)->assertNotFound();
    }
});
