<?php

declare(strict_types=1);

namespace App\Enums;

/** Trạng thái duyệt từ (select ở màn I3). Chữ tiếng Việt nằm ở file ngôn ngữ. */
enum WordStatus: string
{
    case PendingReview = 'pending_review';
    case Approved = 'approved';
    case NeedsFix = 'needs_fix';
    case Hidden = 'hidden';
}
