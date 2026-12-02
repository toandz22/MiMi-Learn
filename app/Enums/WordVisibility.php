<?php

declare(strict_types=1);

namespace App\Enums;

enum WordVisibility: string
{
    /** Chỉ chủ từ thấy. Từ do cô thêm ở trạng thái này cho đến khi được duyệt. */
    case Private = 'private';
    /** Kho chung. */
    case Shared = 'shared';
}
