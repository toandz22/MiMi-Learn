<?php

declare(strict_types=1);

namespace App\Support\Play;

/**
 * Danh sách câu hỏi của một bài, suy ra từ `payload` của bản chụp (activity_snapshots).
 *
 * Khuôn payload (P1.07; P1.08 sẽ sinh ra khi publish):
 *   title, games: ["N1", ...], settings: { shuffle_questions: bool },
 *   words: [{ id, headword, ipa, meaning_vi, image_url }]
 *
 * Danh sách này KHÔNG ngẫu nhiên: cả BuildPlaySession (dựng gói cho máy bé) lẫn RecordAttempt
 * (chấm lại ở máy chủ) dùng chung để hai bên luôn thống nhất "câu nào hợp lệ".
 * Mã câu hỏi = "<trò>:<id từ>", ví dụ "N1:12"; đáp án đúng của trò N1 là chính id từ đó.
 */
final class QuestionCatalog
{
    /** Trò đã có khung chạy. P1.09 thêm N2, M1, M6, L1 vào đây khi làm xong từng trò. */
    public const SUPPORTED_GAMES = ['N1'];

    /** Số hình tối đa trong một câu của N1 (F4: 4 ô hình). */
    public const N1_MAX_OPTIONS = 4;

    /** Số từ tối thiểu để N1 có ít nhất một hình đánh lạc hướng. */
    private const N1_MIN_WORDS = 2;

    /**
     * @param  array<string, mixed>  $payload
     * @return list<string> các trò (theo thứ tự bài) mà khung chạy được và đủ từ để chơi
     */
    public static function games(array $payload): array
    {
        $games = array_values(array_filter(
            (array) ($payload['games'] ?? []),
            fn (mixed $code): bool => is_string($code) && in_array($code, self::SUPPORTED_GAMES, true),
        ));
        $games = array_values(array_unique($games));

        return count(self::words($payload)) >= self::N1_MIN_WORDS ? $games : [];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return list<array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>
     */
    public static function words(array $payload): array
    {
        $words = [];
        foreach ((array) ($payload['words'] ?? []) as $word) {
            if (! is_array($word) || ! isset($word['id']) || ! is_int($word['id']) || ! is_string($word['headword'] ?? null)) {
                continue;
            }

            $words[$word['id']] = [
                'id' => $word['id'],
                'headword' => $word['headword'],
                'ipa' => is_string($word['ipa'] ?? null) ? $word['ipa'] : '',
                'meaning_vi' => is_string($word['meaning_vi'] ?? null) ? $word['meaning_vi'] : '',
                'image_url' => is_string($word['image_url'] ?? null) ? $word['image_url'] : null,
            ];
        }

        return array_values($words);
    }

    /**
     * Mọi câu hỏi của bài theo thứ tự: lần lượt từng trò, trong mỗi trò đi hết các từ.
     *
     * @param  array<string, mixed>  $payload
     * @return list<array{id: string, game: string, word_id: int}>
     */
    public static function questions(array $payload): array
    {
        $words = self::words($payload);
        $questions = [];

        foreach (self::games($payload) as $game) {
            foreach ($words as $word) {
                $questions[] = ['id' => self::questionId($game, $word['id']), 'game' => $game, 'word_id' => $word['id']];
            }
        }

        return $questions;
    }

    public static function questionId(string $game, int $wordId): string
    {
        return $game.':'.$wordId;
    }
}
