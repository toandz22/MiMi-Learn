<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\AgeBand;
use App\Enums\PartOfSpeech;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use Database\Factories\WordFactory;
use Illuminate\Database\Eloquent\Casts\AsEnumCollection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Từ vựng trong ngân hàng từ. owner_id null = từ chung. */
class Word extends Model
{
    /** @use HasFactory<WordFactory> */
    use HasFactory;

    protected $fillable = [
        'headword',
        'pos',
        'spelling_us',
        'ipa_gb',
        'ipa_us',
        'meaning_vi',
        'example_sentence',
        'example_vi',
        'topic_id',
        'unit_id',
        'age_bands',
        'status',
        'owner_id',
        'visibility',
    ];

    protected function casts(): array
    {
        return [
            'pos' => PartOfSpeech::class,
            // Mảng AgeBand lưu thành JSON ["2_4","5_7"].
            'age_bands' => AsEnumCollection::of(AgeBand::class),
            'status' => WordStatus::class,
            'visibility' => WordVisibility::class,
        ];
    }

    /** @return BelongsTo<Topic, $this> */
    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class);
    }

    /** @return BelongsTo<Unit, $this> */
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /** @return BelongsToMany<MediaAsset, $this> */
    public function media(): BelongsToMany
    {
        return $this->belongsToMany(MediaAsset::class, 'word_media')
            ->withPivot(['is_primary', 'locale', 'voice', 'speed', 'source'])
            ->withTimestamps();
    }

    /** @return BelongsToMany<Activity, $this> */
    public function activities(): BelongsToMany
    {
        return $this->belongsToMany(Activity::class, 'activity_words')->withPivot('position');
    }
}
