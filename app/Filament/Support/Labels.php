<?php

declare(strict_types=1);

namespace App\Filament\Support;

use BackedEnum;

/** Nhãn tiếng Việt cho enum, lấy từ lang/vi/admin.php (DB và enum chỉ lưu mã tiếng Anh). */
final class Labels
{
    /**
     * Mảng [mã => nhãn] dùng cho select/checkbox của Filament.
     *
     * @param  class-string<BackedEnum>  $enum
     * @return array<string, string>
     */
    public static function options(string $enum, string $group): array
    {
        $options = [];

        foreach ($enum::cases() as $case) {
            $options[(string) $case->value] = __("admin.{$group}.{$case->value}");
        }

        return $options;
    }

    public static function of(BackedEnum|string|null $value, string $group): string
    {
        if ($value === null) {
            return '';
        }

        return __("admin.{$group}.".($value instanceof BackedEnum ? $value->value : $value));
    }
}
