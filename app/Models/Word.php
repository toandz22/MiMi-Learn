<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\AgeBand;
use App\Enums\MediaType;
use App\Enums\PartOfSpeech;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use Database\Factories\WordFactory;
use Illuminate\Database\Eloquent\Builder;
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
        'image_rejection_reason',
        'image_state',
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

    /**
     * Hình chính của từ. Dùng quan hệ `media` đã nạp (nạp trước bằng with('media.license') để khỏi N+1).
     */
    public function primaryImage(): ?MediaAsset
    {
        return $this->media->first(
            fn (MediaAsset $asset): bool => $asset->type === MediaType::Image && (bool) $asset->pivot->is_primary,
        );
    }

    /**
     * Hình hiển thị cho cô: hình chính, nhưng CHỈ khi giấy phép của hình rõ ràng (nguyên tắc 3).
     * Hình thiếu tác giả/nguồn/ghi nguồn bị coi như chưa có hình; từ vẫn hiện, kèm nhãn "Thiếu hình".
     * Cần nạp trước with('media.license').
     */
    public function publicImage(): ?MediaAsset
    {
        $image = $this->primaryImage();

        return $image !== null && $image->license->clarityProblems() === [] ? $image : null;
    }

    /**
     * Từ cô được thấy trong ngân hàng (C1, C2): kho chung đã duyệt, và từ riêng của chính cô.
     * Từ riêng của cô khác không bao giờ lọt vào. Từ bị ẩn (`hidden`) không hiện cho ai, kể cả chủ từ.
     *
     * @param  Builder<Word>  $query
     * @return Builder<Word>
     */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        return $query
            ->where('status', '!=', WordStatus::Hidden->value)
            ->where(function (Builder $q) use ($user): void {
                $q->where(function (Builder $shared): void {
                    $shared->whereNull('owner_id')
                        ->where('status', WordStatus::Approved->value)
                        ->where('visibility', WordVisibility::Shared->value);
                })->orWhere('owner_id', $user->getKey());
            });
    }

    /** Từ đã có giọng đọc của locale này (en-GB hoặc en-US) chưa. */
    public function hasVoice(string $locale): bool
    {
        return $this->media->contains(
            fn (MediaAsset $asset): bool => $asset->type === MediaType::Audio && $asset->pivot->locale === $locale,
        );
    }

    /** @return BelongsToMany<Activity, $this> */
    public function activities(): BelongsToMany
    {
        return $this->belongsToMany(Activity::class, 'activity_words')->withPivot('position');
    }
}
