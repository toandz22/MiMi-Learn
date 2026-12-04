<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Mật khẩu: ít nhất 8 ký tự (gợi ý ở màn đăng ký).
        Password::defaults(fn (): Password => Password::min(8));

        // Màn chơi của bé (/play/{token}): giới hạn theo (địa chỉ IP, token) để dò token hoặc gửi dồn đều bị chặn.
        // 120 lần/phút đủ rộng cho một bé chơi (mỗi đáp án một lần gửi, có gửi lại khi mất mạng).
        RateLimiter::for('play', fn (Request $request): Limit => Limit::perMinute(120)
            ->by($request->ip().'|'.$request->route('token')));

        // Máy bé báo lỗi âm thanh (P1.15): mỗi trang chỉ gửi tối đa 4 lần (mỗi loại lỗi một lần), nên 20 lần/phút là rộng.
        RateLimiter::for('play-events', fn (Request $request): Limit => Limit::perMinute(20)
            ->by($request->ip().'|'.$request->route('token')));
    }
}
