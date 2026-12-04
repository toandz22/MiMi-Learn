<?php

declare(strict_types=1);

namespace App\Enums;

/** Loại lỗi giọng đọc (khớp `SpeechStatus`/`SpeakResult` ở resources/js/lib/speech/engine.ts). */
enum AudioErrorKind: string
{
    case Unsupported = 'unsupported';
    case NoVoice = 'no_voice';
    case Blocked = 'blocked';
    case PlaybackError = 'playback_error';
}
