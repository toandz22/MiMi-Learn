<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /** Số lần sai tối đa cho MỘT email từ MỘT IP trước khi bị chặn. */
    private const MAX_ATTEMPTS_PER_EMAIL = 5;

    /** Số lần sai tối đa từ MỘT IP (mọi email), chặn kiểu thử nhiều email. */
    private const MAX_ATTEMPTS_PER_IP = 20;

    /** Thời gian khóa tạm, tính bằng giây (cũng là thời gian "nhớ" lần sai). */
    private const DECAY_SECONDS = 300;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => mb_strtolower(trim($this->string('email')->toString())),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Đăng nhập ở trang cô giáo: chỉ chấp nhận tài khoản `teacher` chưa bị khóa.
     * Admin vào `/admin` bằng luồng riêng, không đăng nhập ở đây.
     *
     * Mọi lý do thất bại (sai email, sai mật khẩu, là admin) đều trả CÙNG một thông báo,
     * để không lộ email có tồn tại hay không.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $authenticated = Auth::attempt(
            [
                'email' => $this->string('email')->toString(),
                'password' => $this->string('password')->toString(),
                fn (Builder $query) => $query
                    ->where('role', UserRole::Teacher->value)
                    ->whereNull('locked_at'),
            ],
            $this->boolean('remember'),
        );

        if (! $authenticated) {
            // Cô bị khóa mà nhập ĐÚNG mật khẩu thì mới báo "bị khóa" (người ngoài đoán mật khẩu không biết được gì).
            if ($this->isLockedTeacherWithCorrectPassword()) {
                throw ValidationException::withMessages(['email' => __('auth.locked')]);
            }

            RateLimiter::hit($this->emailThrottleKey(), self::DECAY_SECONDS);
            RateLimiter::hit($this->ipThrottleKey(), self::DECAY_SECONDS);

            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        RateLimiter::clear($this->emailThrottleKey());
    }

    /**
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        $emailKey = $this->emailThrottleKey();
        $ipKey = $this->ipThrottleKey();

        if (
            ! RateLimiter::tooManyAttempts($emailKey, self::MAX_ATTEMPTS_PER_EMAIL)
            && ! RateLimiter::tooManyAttempts($ipKey, self::MAX_ATTEMPTS_PER_IP)
        ) {
            return;
        }

        event(new Lockout($this));

        // Thông báo giống nhau cho mọi email (kể cả email không tồn tại).
        $seconds = max(RateLimiter::availableIn($emailKey), RateLimiter::availableIn($ipKey));

        throw ValidationException::withMessages([
            'email' => __('auth.throttle', ['seconds' => $seconds]),
        ]);
    }

    public function emailThrottleKey(): string
    {
        return 'login:'.Str::transliterate($this->string('email')->toString().'|'.$this->ip());
    }

    public function ipThrottleKey(): string
    {
        return 'login-ip:'.$this->ip();
    }

    private function isLockedTeacherWithCorrectPassword(): bool
    {
        $user = User::query()
            ->where('email', $this->string('email')->toString())
            ->where('role', UserRole::Teacher->value)
            ->whereNotNull('locked_at')
            ->first();

        return $user !== null && Hash::check($this->string('password')->toString(), $user->password);
    }
}
