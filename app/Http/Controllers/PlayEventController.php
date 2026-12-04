<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Events\RecordEvent;
use App\Enums\AudioErrorKind;
use App\Enums\EventName;
use App\Models\Assignment;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Máy bé báo lỗi âm thanh (P1.15, docs/events.md): `POST /play/{token}/events` với `{ name: "audio_error", kind }`.
 * Chỉ nhận đúng một sự kiện và bốn loại lỗi trong `AudioErrorKind`; mọi trường khác bị bỏ. Không lưu chữ nào của người dùng.
 *
 * Luôn trả 204, kể cả token sai/hết hạn hay nội dung lạ: máy bé không cần biết, và không lộ link còn sống hay không.
 * Giới hạn tốc độ riêng ở route (`throttle:play-events`); máy bé chỉ gửi mỗi loại lỗi một lần mỗi lần tải trang.
 */
class PlayEventController extends Controller
{
    public function store(Request $request, string $token, RecordEvent $events): Response
    {
        $name = $request->input('name');
        $kind = $request->input('kind');
        $kind = is_string($kind) ? AudioErrorKind::tryFrom($kind) : null;

        if ($name !== EventName::AudioError->value || $kind === null) {
            return response()->noContent();
        }

        $assignment = Assignment::query()->active()->where('token', $token)->first();
        if ($assignment !== null) {
            $events->handle(EventName::AudioError, $assignment, props: ['kind' => $kind->value]);
        }

        return response()->noContent();
    }
}
