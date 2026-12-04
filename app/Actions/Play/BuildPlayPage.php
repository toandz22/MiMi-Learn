<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Models\Assignment;
use App\Models\Student;
use App\Support\Play\QuestionCatalog;
use App\Support\Play\StyleChoice;

/**
 * Props của trang chơi `/play/{token}` (nhúng JSON vào Blade, không dùng Inertia: bundle riêng, nhẹ).
 * `mode = preview` (D7): không có bé, không có endpoint, KHÔNG ghi attempt.
 */
class BuildPlayPage
{
    public function __construct(private readonly BuildPlaySession $sessions) {}

    /**
     * @return array<string, mixed>
     */
    public function forAssignment(Assignment $assignment, ?Student $student): array
    {
        // Style: tập cô bật ở D6 nhưng cờ "Cho bé chọn phong cách" của lần giao (E1) đè lên cờ của bài.
        $payload = $assignment->playPayload();
        $session = $this->sessions->handle($payload, $assignment->token);

        return [
            'mode' => 'play',
            ...$session,
            'settings' => $this->settings($payload),
            'style' => $this->style($payload, $student?->preferred_style, $student ? route('play.style.save', ['token' => $assignment->token], false) : null),
            'voice' => [
                'accent' => $assignment->accent->value,
                'gender' => $assignment->voice_gender->value,
                'rate' => $assignment->speech_rate->value,
            ],
            // Chỉ id nội bộ và tên gọi (không họ tên, không mã lớp). Không đưa tên vào URL.
            'student' => $student ? ['id' => $student->id, 'name' => $student->display_name] : null,
            'attemptEndpoint' => route('play.attempts.save', ['token' => $assignment->token, 'key' => '__KEY__'], false),
            'allowReplay' => $assignment->allow_replay,
            'supportedGames' => QuestionCatalog::SUPPORTED_GAMES,
        ];
    }

    /**
     * Xem thử cho cô (D7, P1.08 gọi): cùng khung chạy, không bé, không ghi kết quả.
     *
     * @param  array<string, mixed>  $payload
     * @param  array{accent: string, gender: string, rate: string}  $voice
     * @return array<string, mixed>
     */
    public function forPreview(array $payload, array $voice): array
    {
        return [
            'mode' => 'preview',
            ...$this->sessions->handle($payload, 'preview'),
            'settings' => $this->settings($payload),
            // Xem thử: cô thấy cả bước chọn style như bé, nhưng không lưu gì (không có endpoint).
            'style' => $this->style($payload, null, null),
            'voice' => $voice,
            'student' => null,
            'attemptEndpoint' => null,
            'allowReplay' => true,
            'supportedGames' => QuestionCatalog::SUPPORTED_GAMES,
        ];
    }

    /**
     * Cài đặt của bài mà màn chơi dùng (D6). Hiện chỉ `sound`: cô tắt âm thanh thì màn chơi bắt đầu ở chế độ tắt
     * (bé vẫn bật lại bằng công tắc Âm thanh). Trộn thứ tự đã xử lý ở BuildPlaySession.
     *
     * @param  array<string, mixed>  $payload
     * @return array{sound: bool}
     */
    private function settings(array $payload): array
    {
        return ['sound' => (bool) ($payload['settings']['sound'] ?? true)];
    }

    /**
     * Style của màn chơi (P1.10): `current` là style đang dùng (bé đã chọn lần trước, nếu còn được bật; không thì mặc định cô đặt),
     * `allowed` là tập bé được chọn. `canChoose` = chip "Phong cách" ở F3 hiện (cô cho phép và có từ 2 style trở lên).
     * `saveEndpoint` null khi xem thử hoặc chưa chọn bé: chọn được nhưng không nhớ.
     *
     * @param  array<string, mixed>  $payload
     * @return array{default: string, current: string, allowed: list<string>, canChoose: bool, saveEndpoint: string|null}
     */
    private function style(array $payload, ?string $preferred, ?string $saveEndpoint): array
    {
        $choice = StyleChoice::forPayload($payload);

        return [
            'default' => $choice['default'],
            'current' => StyleChoice::current($choice, $preferred),
            'allowed' => $choice['allowed'],
            'canChoose' => $choice['canChoose'],
            'saveEndpoint' => $saveEndpoint,
        ];
    }
}
