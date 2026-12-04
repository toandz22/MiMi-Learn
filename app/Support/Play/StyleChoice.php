<?php

declare(strict_types=1);

namespace App\Support\Play;

use App\Enums\VisualStyle;

/**
 * Tập style bé được chọn của một bài, suy ra từ bản chụp (D6): style mặc định, các style cô bật, cô có cho bé tự chọn không.
 * Dùng chung cho dựng gói chơi và cho việc kiểm tra khi lưu lựa chọn của bé, để hai chỗ không lệch nhau.
 */
final class StyleChoice
{
    /**
     * @param  array<string, mixed>  $payload  payload bản chụp (`visual_style`, `allowed_styles`, `kid_can_pick_style`)
     * @return array{default: string, allowed: list<string>, canChoose: bool}
     */
    public static function forPayload(array $payload): array
    {
        $default = VisualStyle::tryFrom((string) ($payload['visual_style'] ?? ''))?->value ?? VisualStyle::DEFAULT->value;
        $kidCanPick = (bool) ($payload['kid_can_pick_style'] ?? false);

        // Tắt "Cho bé tự chọn style" thì mọi bé chơi style mặc định. Style lạ (chưa làm) bị bỏ; mặc định luôn nằm trong tập.
        $allowed = $kidCanPick
            ? array_values(array_intersect(VisualStyle::values(), [...array_map('strval', (array) ($payload['allowed_styles'] ?? [])), $default]))
            : [$default];

        // Chip "Phong cách" chỉ hiện khi bé có từ 2 style trở lên để chọn.
        return ['default' => $default, 'allowed' => $allowed, 'canChoose' => count($allowed) >= 2];
    }

    /**
     * Style bé đang dùng: lựa chọn đã nhớ nếu còn nằm trong tập cô bật, không thì style mặc định.
     *
     * @param  array{default: string, allowed: list<string>, canChoose: bool}  $choice
     */
    public static function current(array $choice, ?string $preferred): string
    {
        return $preferred !== null && in_array($preferred, $choice['allowed'], true) ? $preferred : $choice['default'];
    }
}
