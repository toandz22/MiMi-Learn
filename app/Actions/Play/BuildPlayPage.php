<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Models\Assignment;
use App\Models\Student;
use App\Support\Play\QuestionCatalog;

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
        $session = $this->sessions->handle($assignment->snapshot->payload, $assignment->token);

        return [
            'mode' => 'play',
            ...$session,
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
            'voice' => $voice,
            'student' => null,
            'attemptEndpoint' => null,
            'allowReplay' => true,
            'supportedGames' => QuestionCatalog::SUPPORTED_GAMES,
        ];
    }
}
