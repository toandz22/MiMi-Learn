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
            'style' => $this->styleFor($assignment, $student),
            'voice' => [
                'accent' => $assignment->accent->value,
                'gender' => $assignment->voice_gender->value,
                'rate' => $assignment->speech_rate->value,
            ],
            // Chỉ id nội bộ và tên gọi (không họ tên, không mã lớp). Không đưa tên vào URL.
            'student' => $student ? $this->student($student) : null,
            // F1: danh sách bé và tên lớp KHÔNG nằm trong HTML (Zalo và các bộ xem trước link đọc HTML này); màn F1 lấy qua endpoint riêng.
            'rosterEndpoint' => route('play.roster', ['token' => $assignment->token], false),
            'dueOn' => $assignment->due_at?->timezone((string) config('mimi.assignments.timezone'))->format('d/m/Y'),
            'studentEndpoint' => route('play.student.save', ['token' => $assignment->token], false),
            'eventsEndpoint' => route('play.events.store', ['token' => $assignment->token], false),
            'attemptEndpoint' => route('play.attempts.save', ['token' => $assignment->token, 'key' => '__KEY__'], false),
            // F9: cổng phụ huynh chỉ có khi cô bật "Cho phụ huynh xem kết quả" ở E1.
            'parent' => [
                'enabled' => $assignment->show_results_to_parent,
                'resultsEndpoint' => route('play.results', ['token' => $assignment->token, 'key' => '__KEY__'], false),
            ],
            'allowReplay' => $assignment->allow_replay,
            'supportedGames' => QuestionCatalog::SUPPORTED_GAMES,
        ];
    }

    /**
     * Gói style của một bé (dùng cho dựng trang và cho phản hồi khi phụ huynh chọn tên bé ở F1):
     * style bé đã nhớ nếu cô còn bật, không thì style mặc định của bài.
     *
     * @return array{default: string, current: string, allowed: list<string>, canChoose: bool, saveEndpoint: string|null}
     */
    public function styleFor(Assignment $assignment, ?Student $student): array
    {
        return $this->style(
            $assignment->playPayload(),
            $student?->preferred_style,
            $student ? route('play.style.save', ['token' => $assignment->token], false) : null,
        );
    }

    /** @return array{id: int, name: string} */
    public function student(Student $student): array
    {
        return ['id' => $student->id, 'name' => $student->display_name];
    }

    /**
     * Bé còn trong lớp được giao (bé đã lưu trữ không hiện), xếp theo tên gọi.
     *
     * @return list<array{id: int, name: string}>
     */
    public function roster(Assignment $assignment): array
    {
        return Student::query()
            ->where('classroom_id', $assignment->classroom_id)
            ->whereNull('archived_at')
            ->orderBy('display_name')
            ->orderBy('id')
            ->get()
            ->map(fn (Student $student): array => $this->student($student))
            ->all();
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
            'rosterEndpoint' => null,
            'dueOn' => null,
            'studentEndpoint' => null,
            'eventsEndpoint' => null,
            'attemptEndpoint' => null,
            'parent' => null,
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
