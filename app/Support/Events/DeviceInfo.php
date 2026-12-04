<?php

declare(strict_types=1);

namespace App\Support\Events;

/**
 * Rút gọn user agent thành ba nhãn (hệ điều hành, trình duyệt, loại máy). Chuỗi user agent gốc KHÔNG được lưu ở đâu cả
 * (docs/events.md): nó đủ riêng để nhận ra một thiết bị.
 * `zalo` tách riêng vì phụ huynh mở link từ nhóm Zalo (trình duyệt trong Zalo hay lỗi âm thanh).
 */
final class DeviceInfo
{
    /** @return array{device_os: string, device_browser: string, device_type: string} */
    public static function fromUserAgent(?string $userAgent): array
    {
        $ua = (string) $userAgent;

        return [
            'device_os' => self::os($ua),
            'device_browser' => self::browser($ua),
            'device_type' => self::type($ua),
        ];
    }

    private static function os(string $ua): string
    {
        return match (true) {
            (bool) preg_match('/Android/i', $ua) => 'android',
            (bool) preg_match('/iPhone|iPad|iPod/i', $ua) => 'ios',
            (bool) preg_match('/Windows/i', $ua) => 'windows',
            (bool) preg_match('/Macintosh|Mac OS X/i', $ua) => 'macos',
            (bool) preg_match('/Linux|X11/i', $ua) => 'linux',
            default => 'other',
        };
    }

    private static function browser(string $ua): string
    {
        return match (true) {
            (bool) preg_match('/Zalo/i', $ua) => 'zalo',
            (bool) preg_match('/FBAN|FBAV|FB_IAB/i', $ua) => 'facebook',
            (bool) preg_match('/Edg(e|A|iOS)?\//i', $ua) => 'edge',
            (bool) preg_match('/SamsungBrowser/i', $ua) => 'samsung',
            (bool) preg_match('/Firefox|FxiOS/i', $ua) => 'firefox',
            (bool) preg_match('/Chrome|CriOS|Chromium/i', $ua) => 'chrome',
            (bool) preg_match('/Safari/i', $ua) && preg_match('/Version\//i', $ua) => 'safari',
            default => 'other',
        };
    }

    private static function type(string $ua): string
    {
        return match (true) {
            $ua === '' => 'other',
            (bool) preg_match('/iPad|Tablet/i', $ua) => 'tablet',
            (bool) preg_match('/Android/i', $ua) && ! preg_match('/Mobile/i', $ua) => 'tablet',
            (bool) preg_match('/Mobile|iPhone|iPod|Android/i', $ua) => 'mobile',
            default => 'desktop',
        };
    }
}
