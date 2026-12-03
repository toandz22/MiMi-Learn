<?php

declare(strict_types=1);

namespace App\Support\Play;

/**
 * Dấu băm để máy bé phản hồi đúng/sai TỨC THÌ (kể cả khi mất mạng) mà gói gửi đi không chứa
 * đáp án rõ. Quyết định của Toàn (P1.07): "dấu băm cục bộ + máy chủ chấm lại".
 *
 *   salt  = 16 ký tự hex, ổn định theo (token, câu hỏi), tính bằng HMAC với app key
 *   proof = sha256("<salt>:<id lựa chọn đúng>")
 *
 * Máy bé tính sha256("<salt>:<id ô vừa chạm>") rồi so với `proof`. Điểm lưu ở DB KHÔNG tin kết quả
 * đó: RecordAttempt chấm lại từ bản chụp bài. Giới hạn đã chấp nhận: người cố tình dò có thể thử
 * từng ô (chỉ 3–4 lựa chọn); dấu băm chỉ ngăn đáp án lộ ra khi mở gói dữ liệu.
 */
final class AnswerProof
{
    public static function salt(string $scope, string $questionId): string
    {
        return substr(hash_hmac('sha256', $scope.'|'.$questionId, self::key()), 0, 16);
    }

    public static function proof(string $salt, int $correctOptionId): string
    {
        return hash('sha256', $salt.':'.$correctOptionId);
    }

    /**
     * M1 (ghép cặp): một câu có nhiều cặp nên dấu băm riêng cho từng cặp,
     * sha256("<salt>:<id từ>:<id hình đúng>"). Máy bé băm (từ đang chọn, hình vừa chạm) rồi so.
     */
    public static function pairProof(string $salt, int $wordId, int $correctOptionId): string
    {
        return hash('sha256', $salt.':'.$wordId.':'.$correctOptionId);
    }

    private static function key(): string
    {
        return (string) config('app.key');
    }
}
