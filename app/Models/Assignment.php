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
        'kid_can_pick_style',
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
            'kid_can_pick_style' => 'boolean',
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

    /** Link đã hết hạn (chưa thu hồi). */
    public function scopeExpired(Builder $query): void
    {
        $query->whereNull('revoked_at')->whereNotNull('expires_at')->where('expires_at', '<=', now());
    }

    public function scopeRevoked(Builder $query): void
    {
        $query->whereNotNull('revoked_at');
    }

    /** Trạng thái link cho E3: thu hồi thắng hết hạn (cô đã chủ động thu hồi). */
    public function linkStatus(): string
    {
        return match (true) {
            $this->revoked_at !== null => 'revoked',
            $this->expires_at !== null && ! $this->expires_at->isFuture() => 'expired',
            default => 'open',
        };
    }

    /**
     * Payload của bản chụp kèm cờ "Cho bé chọn phong cách" của LẦN GIAO: cô tắt ở E1 thì bé không chọn được dù bài cho phép.
     * Mọi nơi đọc style của bé (dựng màn chơi, lưu lựa chọn) dùng hàm này để không lệch nhau.
     *
     * @return array<string, mixed>
     */
    public function playPayload(): array
    {
        $payload = $this->snapshot->payload;
        $payload['kid_can_pick_style'] = $this->kid_can_pick_style && (bool) ($payload['kid_can_pick_style'] ?? false);

        return $payload;
    }

    /** Link tuyệt đối cho phụ huynh. Token chỉ nằm ở đây và trong DB, không đi vào log. */
    public function playUrl(): string
    {
        return route('play.show', ['token' => $this->token]);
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
