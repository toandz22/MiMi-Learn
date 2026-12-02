<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\Accent;
use App\Enums\ActivityOrigin;
use App\Enums\ActivityStatus;
use App\Enums\AgeBand;
use App\Enums\SpeechRate;
use App\Enums\VoiceGender;
use Database\Factories\ActivityFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Bài của cô (bản đang soạn). Khi publish, nội dung được chụp vào ActivitySnapshot. */
class Activity extends Model
{
    /** @use HasFactory<ActivityFactory> */
    use HasFactory;

    protected $fillable = [
        'owner_id',
        'title',
        'age_band',
        'status',
        'origin',
        'games',
        'default_accent',
        'voice_gender',
        'speech_rate',
        'game_settings',
        'visual_style',
        'allowed_styles',
        'kid_can_pick_style',
        'source_activity_id',
        'is_public',
    ];

    protected function casts(): array
    {
        return [
            'age_band' => AgeBand::class,
            'status' => ActivityStatus::class,
            'origin' => ActivityOrigin::class,
            'games' => 'array',
            'default_accent' => Accent::class,
            'voice_gender' => VoiceGender::class,
            'speech_rate' => SpeechRate::class,
            'game_settings' => 'array',
            'allowed_styles' => 'array',
            'kid_can_pick_style' => 'boolean',
            'is_public' => 'boolean',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /** @return BelongsTo<Activity, $this> */
    public function sourceActivity(): BelongsTo
    {
        return $this->belongsTo(self::class, 'source_activity_id');
    }

    /** @return BelongsToMany<Word, $this> */
    public function words(): BelongsToMany
    {
        return $this->belongsToMany(Word::class, 'activity_words')
            ->withPivot('position')
            ->orderByPivot('position');
    }

    /** @return HasMany<ActivitySnapshot, $this> */
    public function snapshots(): HasMany
    {
        return $this->hasMany(ActivitySnapshot::class);
    }
}
