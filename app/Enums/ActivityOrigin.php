<?php

declare(strict_types=1);

namespace App\Enums;

enum ActivityOrigin: string
{
    /** Cô tự soạn (không AI). */
    case Manual = 'manual';
    /** Nhân bản từ thư viện. */
    case Library = 'library';
    /** AI soạn bản nháp (Phase 4, tùy chọn). */
    case Ai = 'ai';
}
