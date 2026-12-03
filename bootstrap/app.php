<?php

declare(strict_types=1);

use App\Http\Middleware\EnsureOnboarded;
use App\Http\Middleware\EnsureTeacher;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Ghi kết quả của bé (P1.07): không có tài khoản/cookie đăng nhập để bị CSRF lợi dụng; token trong URL là
        // thứ bảo vệ. Miễn CSRF để máy bé gửi lại được sau khi mở trang rất lâu hoặc mất mạng giữa chừng.
        $middleware->validateCsrfTokens(except: ['play/*/attempts/*']);

        // Khu vực của cô giáo: ->middleware(['auth', 'verified', 'teacher', 'onboarded'])
        $middleware->alias([
            'teacher' => EnsureTeacher::class,
            'onboarded' => EnsureOnboarded::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
