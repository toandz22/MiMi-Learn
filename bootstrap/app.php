<?php

declare(strict_types=1);

use App\Http\Controllers\PlayController;
use App\Http\Middleware\EnsureOnboarded;
use App\Http\Middleware\EnsureTeacher;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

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

        // Ghi kết quả và style bé chọn (P1.07, P1.10): không có tài khoản/cookie đăng nhập để bị CSRF lợi dụng; token trong URL là
        // thứ bảo vệ. Miễn CSRF để máy bé gửi lại được sau khi mở trang rất lâu hoặc mất mạng giữa chừng.
        $middleware->validateCsrfTokens(except: ['play/*/attempts/*', 'play/*/style', 'play/*/student', 'play/*/events']);

        // Khu vực của cô giáo: ->middleware(['auth', 'verified', 'teacher', 'onboarded'])
        $middleware->alias([
            'teacher' => EnsureTeacher::class,
            'onboarded' => EnsureOnboarded::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Mở /play/... sai (token sai, hết hạn, thu hồi, sai khuôn dạng) luôn ra CÙNG một trang báo hết hạn (F2).
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->isMethod('GET') && $request->is('play/*') && ! $request->expectsJson()) {
                return PlayController::unavailable();
            }

            return null;
        });
    })->create();
