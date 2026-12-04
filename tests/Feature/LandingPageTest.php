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

test('"Xem bé chơi thử" mở màn chơi mẫu công khai: xem thử, không bé, không endpoint ghi kết quả', function () {
    $props = $this->get('/demo')->assertOk()->viewData('props');

    expect($props['mode'])->toBe('preview')
        ->and($props['student'])->toBeNull()
        ->and($props['attemptEndpoint'])->toBeNull()
        ->and($props['studentEndpoint'])->toBeNull()
        ->and($props['parent'])->toBeNull()
        ->and($props['rosterEndpoint'])->toBeNull()
        ->and($props['wordCount'])->toBe(8)
        ->and(collect($props['questions'])->pluck('game')->unique()->values()->all())->toBe(['N2', 'N1', 'M1', 'M6', 'L1']);
});

test('màn chơi mẫu không cần đăng nhập, không lập chỉ mục, không rò Referer', function () {
    $this->get('/demo')
        ->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertHeader('Referrer-Policy', 'no-referrer');
});

test('A1 không có route hay trang cho chế độ TV hoặc phòng realtime (quyết định đã chốt)', function () {
    foreach (['/tv', '/classroom-mode', '/room'] as $path) {
        $this->get($path)->assertNotFound();
    }
});
