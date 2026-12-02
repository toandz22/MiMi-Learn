<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/**
 * Hình của từ chưa đủ điều kiện công khai (thiếu hình hoặc giấy phép chưa rõ ràng).
 * `problems` là các câu tiếng Việt đã dịch, hiển thị thẳng cho admin.
 */
class ImageNotPublishable extends RuntimeException
{
    /** @param list<string> $problems */
    public function __construct(public readonly array $problems)
    {
        parent::__construct(implode(' ', $problems));
    }
}
