<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\Accent;
use App\Enums\SpeechRate;
use App\Enums\VoiceGender;
use Database\Factories\AssignmentFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/** Bài giao cho một lớp, mở bằng link /play/{token}. Token ngẫu nhiên, có hạn, thu hồi được. */
class Assignment extends Model
{
    /** @use HasFactory<AssignmentFactory> */
    use HasFactory;

    /** Độ dài token sinh tự động (ký tự chữ-số ngẫu nhiên, an toàn mật mã). */
    public const TOKEN_LENGTH = 48;

    /** Token KHÔNG nằm trong $fillable: chỉ do hệ thống sinh (xem booted()). */
    protected $fillable = [
        'activity_snapshot_id',
        'classroom_id',
        'due_at',
        'expires_at',
        'revoked_at',
        'accent',
        'voice_gender',
        'speech_rate',
        'allow_replay',
        'show_results_to_parent',
        'zalo_message',
    ];

    protected function casts(): array
    {
        return [
            'due_at' => 'datetime',
            'expires_at' => 'datetime',
            'revoked_at' => 'datetime',
            'accent' => Accent::class,
            'voice_gender' => VoiceGender::class,
            'speech_rate' => SpeechRate::class,
            'allow_replay' => 'boolean',
            'show_results_to_parent' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $assignment): void {
            if (empty($assignment->token)) {
                $assignment->token = Str::random(self::TOKEN_LENGTH);
            }
        });
    }

    /** Link còn dùng được: chưa thu hồi và chưa hết hạn. */
    public function scopeActive(Builder $query): void
    {
        $query->whereNull('revoked_at')
            ->where(fn (Builder $q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()));
    }

    public function isActive(): bool
    {
        return $this->revoked_at === null
            && ($this->expires_at === null || $this->expires_at->isFuture());
    }

    /** @return BelongsTo<ActivitySnapshot, $this> */
    public function snapshot(): BelongsTo
    {
        return $this->belongsTo(ActivitySnapshot::class, 'activity_snapshot_id');
    }

    /** @return BelongsTo<Classroom, $this> */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    /** @return HasMany<Attempt, $this> */
    public function attempts(): HasMany
    {
        return $this->hasMany(Attempt::class);
    }
}
