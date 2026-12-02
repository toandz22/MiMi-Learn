<?php

declare(strict_types=1);

namespace App\Enums;

/** Giọng đọc theo vùng. Anh–Anh là mặc định (quyết định đã chốt). */
enum Accent: string
{
    case BritishEnglish = 'en-GB';
    case AmericanEnglish = 'en-US';
}
