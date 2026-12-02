<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PlayMode;
use Database\Factories\AttemptFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Lượt chơi của một bé. Trỏ bản chụp (snapshot), KHÔNG trỏ activity đang sửa. */
class Attempt extends Model
{
    /** @use HasFactory<AttemptFactory> */
    use HasFactory;

    protected $fillable = [
        'assignment_id',
        'activity_snapshot_id',
        'student_id',
        'play_mode',
        'started_at',
        'finished_at',
        'score',
        'total',
        'duration_sec',
        'idempotency_key',
    ];

    protected function casts(): array
    {
        return [
            'play_mode' => PlayMode::class,
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Assignment, $this> */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    /** @return BelongsTo<ActivitySnapshot, $this> */
    public function snapshot(): BelongsTo
    {
        return $this->belongsTo(ActivitySnapshot::class, 'activity_snapshot_id');
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /** @return HasMany<AttemptAnswer, $this> */
    public function answers(): HasMany
    {
        return $this->hasMany(AttemptAnswer::class);
    }
}
