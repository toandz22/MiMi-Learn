<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Visual style của màn chơi (docs/design-system.md mục 7). Phase 1 chỉ có hai style (P1.10 dựng phần hiển thị);
 * sáu style còn lại thêm vào đây ở Phase 2, không đổi logic trò chơi.
 */
enum VisualStyle: string
{
    case Mimi = 'mimi';
    case Forest = 'forest';

    /** Style mặc định khi cô chưa chọn. */
    public const DEFAULT = self::Mimi;

    /** @return list<string> */
    public static function values(): array
    {
        return array_map(fn (self $style): string => $style->value, self::cases());
    }
}
