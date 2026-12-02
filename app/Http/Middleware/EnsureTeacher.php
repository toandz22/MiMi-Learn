<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Khu vực của cô giáo chỉ dành cho tài khoản `teacher` chưa bị khóa.
 * - Admin có panel riêng (`/admin`, P1.14): vào đây bị 403.
 * - Cô bị khóa (màn I5) khi đang có phiên đăng nhập: đăng xuất ngay.
 * Dùng sau `auth` và `verified`.
 */
class EnsureTeacher
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return $next($request);
        }

        if ($user->locked_at !== null) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors(['email' => __('auth.locked')]);
        }

        abort_unless($user->isTeacher(), 403);

        return $next($request);
    }
}
