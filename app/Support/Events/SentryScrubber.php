<?php

declare(strict_types=1);

namespace App\Support\Events;

use Sentry\Breadcrumb;
use Sentry\Event;
use Sentry\EventHint;

/**
 * Làm sạch báo lỗi trước khi gửi Sentry (P1.15, docs/events.md). Token của link lớp nằm trong URL `/play/{token}` và là
 * "mật khẩu" của link, nên mọi chỗ có URL hoặc chữ (đường dẫn yêu cầu, tên transaction, thông báo lỗi, breadcrumb) đều bị thay bằng
 * `/play/{token}`. `send_default_pii` tắt nên Sentry không gửi cookie, body, header, IP; ở đây chỉ lo token.
 * Tên bé không đi qua đây vì không bao giờ nằm trong URL hay thông báo lỗi (CLAUDE.md).
 */
final class SentryScrubber
{
    private const PATTERN = '#/play/[A-Za-z0-9]{20,64}#';

    public static function beforeSend(Event $event, ?EventHint $hint = null): Event
    {
        $request = $event->getRequest();
        foreach (['url', 'query_string'] as $field) {
            if (isset($request[$field]) && is_string($request[$field])) {
                $request[$field] = self::clean($request[$field]);
            }
        }
        unset($request['cookies'], $request['data'], $request['headers']);
        $event->setRequest($request);

        if ($event->getTransaction() !== null) {
            $event->setTransaction(self::clean($event->getTransaction()));
        }

        if ($event->getMessage() !== null) {
            $event->setMessage(self::clean($event->getMessage()));
        }

        foreach ($event->getExceptions() as $exception) {
            $exception->setValue(self::clean($exception->getValue()));
        }

        $event->setBreadcrumb(array_map(self::breadcrumb(...), $event->getBreadcrumbs()));

        return $event;
    }

    public static function beforeBreadcrumb(Breadcrumb $breadcrumb): Breadcrumb
    {
        return self::breadcrumb($breadcrumb);
    }

    public static function clean(string $text): string
    {
        return (string) preg_replace(self::PATTERN, '/play/{token}', $text);
    }

    private static function breadcrumb(Breadcrumb $breadcrumb): Breadcrumb
    {
        if ($breadcrumb->getMessage() !== null) {
            $breadcrumb = $breadcrumb->withMessage(self::clean($breadcrumb->getMessage()));
        }

        foreach ($breadcrumb->getMetadata() as $name => $value) {
            if (is_string($value)) {
                $breadcrumb = $breadcrumb->withMetadata((string) $name, self::clean($value));
            }
        }

        return $breadcrumb;
    }
}
