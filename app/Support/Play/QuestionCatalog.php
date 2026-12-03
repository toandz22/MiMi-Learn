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
 * (chấm lại ở máy chủ) dùng chung để hai bên luôn thống nhất "câu nào hợp lệ" và "đáp án đúng là gì".
 *
 * Năm trò của P1.09 (mã câu hỏi = "<trò>:<id từ đầu tiên>"):
 *  - N1 Nghe và chạm, L1 Trắc nghiệm chữ: một câu mỗi từ; lựa chọn là id từ, đáp án đúng là chính id từ đó.
 *  - M1 Ghép cặp từ và hình: một câu = một "vòng" 2–3 cặp (xem m1Rounds); mỗi cặp là một từ, lựa chọn là id hình
 *    (= id từ), đáp án đúng của cặp là chính id từ. Kết quả ghi mỗi từ một dòng.
 *  - M6 Đúng hay sai: một câu mỗi từ; lựa chọn 1 = Đúng, 0 = Sai. Từ hiện cạnh hình là từ đúng hoặc một từ khác,
 *    chọn XÁC ĐỊNH theo payload (m6Pairings) để máy chủ chấm lại được.
 *  - N2 Thẻ học từ: không chấm điểm, không ghi `attempt_answers`.
 */
final class QuestionCatalog
{
    /** Trò đã có khung chạy. */
    public const SUPPORTED_GAMES = ['N2', 'N1', 'M1', 'M6', 'L1'];

    /** Trò không chấm điểm: máy chủ nhận nhưng không ghi dòng kết quả, không tính vào điểm/tổng. */
    public const UNGRADED_GAMES = ['N2'];

    /** Số hình tối đa trong một câu của N1 (F4: 4 ô hình) và số đáp án chữ tối đa của L1. */
    public const N1_MAX_OPTIONS = 4;

    /** Số cặp tối đa trong một vòng M1 (F5: 3 từ, 3 hình). */
    public const M1_MAX_PAIRS = 3;

    /** Lựa chọn của M6. */
    public const M6_TRUE = 1;

    public const M6_FALSE = 0;

    /** Số từ tối thiểu để mỗi trò chơi được (cần hình/đáp án đánh lạc hướng). */
    private const MIN_WORDS = ['N2' => 1, 'N1' => 2, 'L1' => 2, 'M6' => 2, 'M1' => 3];

    /**
     * @param  array<string, mixed>  $payload
     * @return list<string> các trò (theo thứ tự bài) mà khung chạy được và đủ từ để chơi
     */
    public static function games(array $payload): array
    {
        $wordCount = count(self::words($payload));
        $games = array_values(array_filter(
            (array) ($payload['games'] ?? []),
            fn (mixed $code): bool => is_string($code)
                && in_array($code, self::SUPPORTED_GAMES, true)
                && $wordCount >= self::MIN_WORDS[$code],
        ));

        return array_values(array_unique($games));
    }

    public static function isGraded(string $game): bool
    {
        return ! in_array($game, self::UNGRADED_GAMES, true);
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
     * Mọi câu hỏi của bài theo thứ tự: lần lượt từng trò, trong mỗi trò đi hết các từ (M1: hết các vòng).
     * `word_ids` là các từ mà câu đó cho kết quả (một từ, riêng M1 là 2–3 từ của vòng).
     *
     * @param  array<string, mixed>  $payload
     * @return list<array{id: string, game: string, word_id: int, word_ids: list<int>}>
     */
    public static function questions(array $payload): array
    {
        $wordIds = array_column(self::words($payload), 'id');
        $questions = [];

        foreach (self::games($payload) as $game) {
            $groups = $game === 'M1' ? self::m1Rounds($wordIds) : array_map(fn (int $id): array => [$id], $wordIds);

            foreach ($groups as $group) {
                $questions[] = ['id' => self::questionId($game, $group[0]), 'game' => $game, 'word_id' => $group[0], 'word_ids' => $group];
            }
        }

        return $questions;
    }

    /**
     * Các (trò, từ) mà bé phải có kết quả, theo thứ tự.
     *
     * @param  array<string, mixed>  $payload
     * @return list<array{game: string, word_id: int}>
     */
    public static function answerKeys(array $payload): array
    {
        $keys = [];
        foreach (self::questions($payload) as $question) {
            foreach ($question['word_ids'] as $wordId) {
                $keys[] = ['game' => $question['game'], 'word_id' => $wordId];
            }
        }

        return $keys;
    }

    public static function questionId(string $game, int $wordId): string
    {
        return $game.':'.$wordId;
    }

    /**
     * Chia các từ thành các vòng 2–3 cặp cho M1, đều nhau và theo thứ tự (8 từ → 3+3+2; 4 → 2+2; 5 → 3+2).
     *
     * @param  list<int>  $wordIds
     * @return list<list<int>>
     */
    public static function m1Rounds(array $wordIds): array
    {
        $count = count($wordIds);
        if ($count < self::MIN_WORDS['M1']) {
            return [];
        }

        $rounds = (int) ceil($count / self::M1_MAX_PAIRS);
        $base = intdiv($count, $rounds);
        $extra = $count % $rounds;
        $result = [];
        $offset = 0;

        for ($round = 0; $round < $rounds; $round++) {
            $size = $base + ($round < $extra ? 1 : 0);
            $result[] = array_slice($wordIds, $offset, $size);
            $offset += $size;
        }

        return $result;
    }

    /**
     * M6: từ nào hiện cạnh hình của từ nào. Xác định (không ngẫu nhiên) và cân bằng: xếp các từ theo crc32,
     * một nửa (hạng lẻ) bị ghép với một từ KHÁC, nửa còn lại ghép đúng.
     *
     * @param  array<string, mixed>  $payload
     * @return array<int, int> id từ của hình => id từ hiện cạnh hình (bằng nhau = khớp)
     */
    public static function m6Pairings(array $payload): array
    {
        $ids = array_column(self::words($payload), 'id');
        $count = count($ids);
        if ($count < self::MIN_WORDS['M6']) {
            return [];
        }

        $ranked = $ids;
        usort($ranked, fn (int $a, int $b): int => [crc32('M6|'.$a), $a] <=> [crc32('M6|'.$b), $b]);
        $mismatched = [];
        foreach ($ranked as $rank => $id) {
            $mismatched[$id] = $rank % 2 === 1;
        }

        $pairings = [];
        foreach ($ids as $index => $id) {
            // Lệch 1..count-1 vị trí nên không bao giờ trùng chính nó.
            $pairings[$id] = $mismatched[$id] ? $ids[($index + 1 + crc32('M6x|'.$id) % ($count - 1)) % $count] : $id;
        }

        return $pairings;
    }

    /**
     * Lựa chọn đúng của một câu, null nếu trò không chấm điểm.
     *
     * @param  array<string, mixed>  $payload
     */
    public static function correctChoice(array $payload, string $game, int $wordId): ?int
    {
        return match ($game) {
            'N1', 'L1', 'M1' => $wordId,
            'M6' => (self::m6Pairings($payload)[$wordId] ?? null) === $wordId ? self::M6_TRUE : self::M6_FALSE,
            default => null,
        };
    }

    /** @param  list<int>  $validWordIds */
    public static function isValidChoice(string $game, int $choice, array $validWordIds): bool
    {
        return $game === 'M6'
            ? in_array($choice, [self::M6_TRUE, self::M6_FALSE], true)
            : in_array($choice, $validWordIds, true);
    }
}
