<?php

declare(strict_types=1);

// P0.02: trang mẫu design system chỉ hiện ở môi trường local.

test('/design-system mở được ở môi trường local', function () {
    $this->app->detectEnvironment(fn () => 'local');

    $this->get('/design-system')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('design-system'));
});

test('/design-system trả 404 ở môi trường testing, staging và production', function (string $environment) {
    $this->app->detectEnvironment(fn () => $environment);

    $this->get('/design-system')->assertNotFound();
})->with(['testing', 'staging', 'production']);

test('token thương hiệu có trong CSS và font tự host (không gọi Google Fonts)', function () {
    $css = file_get_contents(resource_path('css/mimi.css'));

    expect($css)->toContain('--color-mimi-pink: #dc71a5')
        ->and($css)->toContain('--color-mimi-teal: #64bbb8')
        ->and($css)->toContain('--color-mimi-ink: #3d0f26');

    $layout = file_get_contents(resource_path('views/app.blade.php'));
    expect($layout)->not->toContain('fonts.googleapis.com')
        ->and($layout)->not->toContain('fonts.bunny.net');
});
