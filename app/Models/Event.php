<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\EventName;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Sự kiện đo lường (P1.15). Chỉ id nội bộ và máy rút gọn; KHÔNG có tên bé, token, IP hay user agent gốc.
 * Không có `updated_at`: sự kiện chỉ thêm, không sửa.
 */
class Event extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'name',
        'assignment_id',
        'classroom_id',
        'student_id',
        'attempt_id',
        'device_os',
        'device_browser',
        'device_type',
        'props',
    ];

    protected function casts(): array
    {
        return [
            'name' => EventName::class,
            'props' => 'array',
        ];
    }

    /** @return BelongsTo<Assignment, $this> */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    /** @return BelongsTo<Student, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
