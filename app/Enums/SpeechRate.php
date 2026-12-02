<?php

declare(strict_types=1);

namespace App\Enums;

enum SpeechRate: string
{
    /** Chậm: mặc định cho nhóm 2–4 tuổi. */
    case Slow = 'slow';
    case Normal = 'normal';
}
