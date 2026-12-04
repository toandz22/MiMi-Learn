<?php

declare(strict_types=1);

namespace App\Enums;

/** Năm sự kiện đo lường (docs/events.md). Bốn sự kiện đầu do máy chủ ghi; chỉ `audio_error` do máy bé báo. */
enum EventName: string
{
    case LinkOpened = 'link_opened';
    case StudentPicked = 'student_picked';
    case AttemptStarted = 'attempt_started';
    case AttemptCompleted = 'attempt_completed';
    case AudioError = 'audio_error';
}
