<?php

declare(strict_types=1);

namespace App\Enums;

/** Ba nhóm tuổi của sản phẩm: 2–4, 5–7, 8–10. */
enum AgeBand: string
{
    case Age2To4 = '2_4';
    case Age5To7 = '5_7';
    case Age8To10 = '8_10';
}
