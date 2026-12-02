<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\Accent;
use App\Enums\SpeechRate;
use App\Enums\UserRole;
use App\Enums\VoiceGender;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements FilamentUser, MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Các cột cho gán hàng loạt. KHÔNG có `role`, `locked_at`, `onboarded_at`: vai trò chỉ gán tường minh
     * (seeder/lệnh artisan), để không ai tự nâng quyền admin qua form đăng ký.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'school',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'default_accent' => Accent::class,
            'default_voice_gender' => VoiceGender::class,
            'default_speech_rate' => SpeechRate::class,
            'locked_at' => 'datetime',
            'preferred_age_bands' => 'array',
            'onboarded_at' => 'datetime',
        ];
    }

    /**
     * Cổng vào /admin: chỉ admin chưa bị khóa. Cô giáo (teacher) bị Filament trả 403.
     */
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->isAdmin() && $this->locked_at === null;
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    /** Cô đã đi hết màn làm quen (A5) chưa. */
    public function hasOnboarded(): bool
    {
        return $this->onboarded_at !== null;
    }

    public function isTeacher(): bool
    {
        return $this->role === UserRole::Teacher;
    }

    /** @return HasMany<Classroom, $this> */
    public function classrooms(): HasMany
    {
        return $this->hasMany(Classroom::class, 'teacher_id');
    }

    /** @return HasMany<Activity, $this> */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'owner_id');
    }

    /** @return HasMany<Word, $this> */
    public function words(): HasMany
    {
        return $this->hasMany(Word::class, 'owner_id');
    }

    /** @return HasMany<UsageCounter, $this> */
    public function usageCounters(): HasMany
    {
        return $this->hasMany(UsageCounter::class);
    }
}
