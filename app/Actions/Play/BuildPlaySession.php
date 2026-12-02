<?php

declare(strict_types=1);

namespace App\Actions\Play;

use App\Support\Play\AnswerProof;
use App\Support\Play\QuestionCatalog;

/**
 * Dựng gói dữ liệu cho khung chạy trò chơi (React) từ `payload` của bản chụp bài.
 *
 * Gói gửi cho máy bé KHÔNG chứa đáp án đúng ở dạng rõ: mỗi câu chỉ có `salt` và `proof` (xem
 * AnswerProof). Dùng được cho cả lượt chơi thật lẫn xem thử (D7): xem thử truyền `scope` bất kỳ.
 */
class BuildPlaySession
{
    /**
     * @param  array<string, mixed>  $payload  nội dung bản chụp
     * @param  string  $scope  khóa tính salt: token của link lớp, hoặc "preview"
     * @return array{title: string, wordCount: int, estimatedMinutes: int, questions: list<array<string, mixed>>, assets: array{images: list<string>}}
     */
    public function handle(array $payload, string $scope): array
    {
        $words = [];
        foreach (QuestionCatalog::words($payload) as $word) {
            $words[$word['id']] = $word;
        }

        $questions = [];
        foreach (QuestionCatalog::questions($payload) as $question) {
            $questions[] = $this->question($question, $words, $scope);
        }

        if ((bool) ($payload['settings']['shuffle_questions'] ?? false)) {
            shuffle($questions);
        }

        $images = array_values(array_unique(array_filter(array_column($words, 'image_url'))));

        return [
            'title' => is_string($payload['title'] ?? null) ? $payload['title'] : '',
            'wordCount' => count($words),
            // [Suy ra] khoảng 40 giây một từ, làm tròn lên, tối thiểu 1 phút.
            'estimatedMinutes' => max(1, (int) ceil(count($words) * 40 / 60)),
            'questions' => $questions,
            'assets' => ['images' => $images],
        ];
    }

    /**
     * @param  array{id: string, game: string, word_id: int}  $question
     * @param  array<int, array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>  $words
     * @return array<string, mixed>
     */
    private function question(array $question, array $words, string $scope): array
    {
        $word = $words[$question['word_id']];
        $salt = AnswerProof::salt($scope, $question['id']);

        // N1: ô đúng + tối đa 3 ô đánh lạc hướng lấy ngẫu nhiên từ các từ khác, rồi trộn thứ tự.
        $others = array_values(array_filter($words, fn (array $other): bool => $other['id'] !== $word['id']));
        shuffle($others);
        $options = array_merge([$word], array_slice($others, 0, QuestionCatalog::N1_MAX_OPTIONS - 1));
        shuffle($options);

        return [
            'id' => $question['id'],
            'game' => $question['game'],
            'wordId' => $word['id'],
            'headword' => $word['headword'],
            'ipa' => $word['ipa'],
            'meaningVi' => $word['meaning_vi'],
            'options' => array_map(fn (array $option): array => [
                'id' => $option['id'],
                'imageUrl' => $option['image_url'],
                'label' => $option['meaning_vi'],
            ], $options),
            'salt' => $salt,
            'proof' => AnswerProof::proof($salt, $word['id']),
        ];
    }
}
