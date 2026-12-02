<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Chỉ có "parent_link". Chế độ cô điều khiển trên TV (teacher_led) và phòng realtime
 * đã HOÃN (CLAUDE.md, quyết định 8): không thêm giá trị ở đây.
 */
enum PlayMode: string
{
    case ParentLink = 'parent_link';
}
