<?php

declare(strict_types=1);

namespace App\Support\Activities;

/**
 * Cài đặt chơi của một bài (cột `activities.game_settings`, D6 khối "Cài đặt").
 *
 * Phase 1 màn chơi dùng được: trộn thứ tự câu, trộn thứ tự đáp án, âm thanh.
 * `time_limit` và `show_explanation` lưu được nhưng D6 đang khóa (chưa có hẹn giờ và lời giải ở màn chơi),
 * nên luôn là false cho đến khi các phần đó làm xong.
 */
final class ActivitySettings
{
    /** @var array<string, bool> */
    public const DEFAULTS = [
        'shuffle_questions' => true,
        'shuffle_options' => true,
        'time_limit' => false,
        'sound' => true,
        'show_explanation' => false,
    ];

    /** Khóa mà màn chơi chưa hỗ trợ: giữ false dù máy khách gửi gì. */
    public const LOCKED = ['time_limit', 'show_explanation'];

    /**
     * @param  array<string, mixed>|null  $stored
     * @return array<string, bool>
     */
    public static function normalize(?array $stored): array
    {
        $result = [];
        foreach (self::DEFAULTS as $key => $default) {
            $value = $stored[$key] ?? $default;
            $result[$key] = in_array($key, self::LOCKED, true) ? false : filter_var($value, FILTER_VALIDATE_BOOLEAN);
        }

        return $result;
    }
}
