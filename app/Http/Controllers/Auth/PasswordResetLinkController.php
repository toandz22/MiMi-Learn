<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Màn A4: quên mật khẩu.
     */
    public function create(): Response
    {
        return Inertia::render('auth/forgot-password');
    }

    /**
     * Gửi link đặt lại mật khẩu. LUÔN trả cùng một phản hồi dù email có tồn tại hay không
     * (kể cả khi trình gửi báo "chờ đã"), để không lộ email nào đã đăng ký.
     */
    public function store(ForgotPasswordRequest $request): RedirectResponse
    {
        $request->ensureIsNotRateLimited();

        Password::sendResetLink($request->only('email'));

        return back()->with('status', __('passwords.sent'));
    }
}
