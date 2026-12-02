<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ForgotPasswordRequest extends FormRequest
{
    /** Tối đa cho MỘT email từ MỘT IP, và cho MỘT IP (mọi email), trong DECAY_SECONDS. */
    private const MAX_PER_EMAIL = 3;

    private const MAX_PER_IP = 10;

    private const DECAY_SECONDS = 600;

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
        ];
    }

    /**
     * Mỗi lần gửi đều tính (kể cả email không tồn tại), nên giới hạn không để lộ email có tồn tại hay không.
     *
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        $emailKey = $this->emailThrottleKey();
        $ipKey = $this->ipThrottleKey();

        if (
            RateLimiter::tooManyAttempts($emailKey, self::MAX_PER_EMAIL)
            || RateLimiter::tooManyAttempts($ipKey, self::MAX_PER_IP)
        ) {
            $seconds = max(RateLimiter::availableIn($emailKey), RateLimiter::availableIn($ipKey));

            throw ValidationException::withMessages([
                'email' => __('auth.forgot_throttle', ['seconds' => $seconds]),
            ]);
        }

        RateLimiter::hit($emailKey, self::DECAY_SECONDS);
        RateLimiter::hit($ipKey, self::DECAY_SECONDS);
    }

    private function emailThrottleKey(): string
    {
        return 'forgot:'.Str::transliterate($this->string('email')->toString().'|'.$this->ip());
    }

    private function ipThrottleKey(): string
    {
        return 'forgot-ip:'.$this->ip();
    }
}
