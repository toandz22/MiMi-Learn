<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UsageCounterFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Hạn mức theo cô và theo tháng. */
class UsageCounter extends Model
{
    /** @use HasFactory<UsageCounterFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'period',
        'ai_runs',
        'tts_chars',
        'pdf_exports',
        'open_links',
        'upload_mb',
        'limits',
    ];

    protected function casts(): array
    {
        return [
            'limits' => 'array',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
