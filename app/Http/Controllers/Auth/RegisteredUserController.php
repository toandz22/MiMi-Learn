<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\RegisterTeacher;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Màn A3: đăng ký cô giáo.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Tạo tài khoản cô giáo, gửi email xác nhận, rồi đưa tới màn "kiểm tra email".
     * Sau khi xác nhận email, cô chưa làm quen sẽ được chuyển tới A5 (middleware `onboarded`).
     */
    public function store(RegisterRequest $request, RegisterTeacher $registerTeacher): RedirectResponse
    {
        $user = $registerTeacher->handle($request->validated());

        Auth::login($user);

        return to_route('verification.notice');
    }
}
