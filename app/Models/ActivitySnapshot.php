<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ActivitySnapshotFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use LogicException;

/**
 * Nguyên tắc 2: bản chụp CỐ ĐỊNH của bài lúc publish. Assignment và Attempt trỏ vào đây.
 * Không được sửa sau khi tạo: muốn đổi nội dung thì publish bản mới (version + 1).
 */
class ActivitySnapshot extends Model
{
    /** @use HasFactory<ActivitySnapshotFactory> */
    use HasFactory;

    protected $fillable = ['activity_id', 'version', 'payload', 'published_at'];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'published_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function (): never {
            throw new LogicException('Bản chụp bài (activity_snapshots) không được sửa. Hãy publish bản mới.');
        });
    }

    /** @return BelongsTo<Activity, $this> */
    public function activity(): BelongsTo
    {
        return $this->belongsTo(Activity::class);
    }

    /** @return HasMany<Assignment, $this> */
    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class);
    }

    /** @return HasMany<Attempt, $this> */
    public function attempts(): HasMany
    {
        return $this->hasMany(Attempt::class);
    }
}
