<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cô mới đăng ký chưa làm quen lần đầu (A5) thì chuyển tới /onboarding trước khi vào các trang của cô.
 * Dùng sau `auth`, `verified` và `teacher`. Các route của chính /onboarding nằm ngoài nhóm này.
 */
class EnsureOnboarded
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user !== null && ! $user->hasOnboarded()) {
            return redirect()->route('onboarding.show');
        }

        return $next($request);
    }
}
