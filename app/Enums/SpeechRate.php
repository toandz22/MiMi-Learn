<?php

declare(strict_types=1);

namespace App\Enums;

enum SpeechRate: string
{
    /** Chậm: mặc định cho nhóm 2–4 tuổi. */
    case Slow = 'slow';
    /** Vừa (P1.06): mức giữa Chậm và Thường ở bộ chọn giọng. Cột DB là string nên không cần migration. */
    case Medium = 'medium';
    case Normal = 'normal';
}
