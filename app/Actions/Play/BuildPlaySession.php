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

        $pairings = QuestionCatalog::m6Pairings($payload);
        // D6 "Trộn thứ tự đáp án" (mặc định bật). Tắt thì các ô của N1/L1 xếp theo thứ tự từ trong bài.
        $shuffleOptions = (bool) ($payload['settings']['shuffle_options'] ?? true);
        $questions = [];
        foreach (QuestionCatalog::questions($payload) as $question) {
            $questions[] = $this->question($question, $words, $pairings, $scope, $shuffleOptions);
        }

        // Trộn thứ tự câu TRONG từng trò (không trộn lẫn các trò: bài là chuỗi trò, mỗi trò chơi trọn rồi mới sang trò sau).
        if ((bool) ($payload['settings']['shuffle_questions'] ?? false)) {
            $questions = $this->shuffleWithinGames($questions);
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
     * @param  list<array<string, mixed>>  $questions
     * @return list<array<string, mixed>>
     */
    private function shuffleWithinGames(array $questions): array
    {
        $byGame = [];
        foreach ($questions as $question) {
            $byGame[(string) $question['game']][] = $question;
        }

        $result = [];
        foreach ($byGame as $group) {
            shuffle($group);
            array_push($result, ...$group);
        }

        return $result;
    }

    /**
     * @param  array{id: string, game: string, word_id: int, word_ids: list<int>}  $question
     * @param  array<int, array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>  $words
     * @param  array<int, int>  $pairings  M6: id từ của hình => id từ hiện cạnh hình
     * @return array<string, mixed>
     */
    private function question(array $question, array $words, array $pairings, string $scope, bool $shuffleOptions = true): array
    {
        $word = $words[$question['word_id']];
        $salt = AnswerProof::salt($scope, $question['id']);

        $base = [
            'id' => $question['id'],
            'game' => $question['game'],
            'wordId' => $word['id'],
            'headword' => $word['headword'],
            'ipa' => $word['ipa'],
            'meaningVi' => $word['meaning_vi'],
            'imageUrl' => null,
            'shownWord' => $word['headword'],
            'options' => [],
            'pairs' => [],
            'salt' => $salt,
            'proof' => AnswerProof::proof($salt, $word['id']),
        ];

        return match ($question['game']) {
            // N1: ô đúng + tối đa 3 hình đánh lạc hướng lấy ngẫu nhiên từ các từ khác, rồi trộn thứ tự.
            'N1' => [...$base, 'options' => $this->options($word, $words, fn (array $w): array => [
                'id' => $w['id'], 'imageUrl' => $w['image_url'], 'label' => $w['meaning_vi'],
            ], shuffle: $shuffleOptions)],
            // L1: giống N1 nhưng đáp án là chữ (nghĩa tiếng Việt); không lấy hai đáp án trùng nghĩa.
            'L1' => [...$base, 'options' => $this->options($word, $words, fn (array $w): array => [
                'id' => $w['id'], 'imageUrl' => null, 'label' => $w['meaning_vi'],
            ], distinctMeaning: true, shuffle: $shuffleOptions)],
            // M6: hình của từ đúng; từ hiện cạnh hình là từ đúng hoặc từ khác. Lựa chọn 1 = Đúng, 0 = Sai.
            'M6' => $this->trueFalse($base, $word, $words[$pairings[$word['id']] ?? $word['id']], $salt),
            'M1' => $this->pairs($base, $question['word_ids'], $words, $salt),
            // N2: thẻ học từ, không chấm. Cần hình + từ + nghĩa cho cả hai mặt thẻ.
            default => [...$base, 'imageUrl' => $word['image_url']],
        };
    }

    /**
     * @param  array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}  $word
     * @param  array<int, array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>  $words
     * @param  callable(array<string, mixed>): array<string, mixed>  $format
     * @return list<array<string, mixed>>
     */
    private function options(array $word, array $words, callable $format, bool $distinctMeaning = false, bool $shuffle = true): array
    {
        $others = array_values(array_filter($words, fn (array $other): bool => $other['id'] !== $word['id']
            && (! $distinctMeaning || ($other['meaning_vi'] !== '' && $other['meaning_vi'] !== $word['meaning_vi']))));
        shuffle($others);

        $picked = [$word];
        foreach ($others as $other) {
            if (count($picked) >= QuestionCatalog::N1_MAX_OPTIONS) {
                break;
            }
            if ($distinctMeaning && in_array($other['meaning_vi'], array_column($picked, 'meaning_vi'), true)) {
                continue;
            }
            $picked[] = $other;
        }
        if ($shuffle) {
            shuffle($picked);
        } else {
            // Thứ tự từ trong bài (khóa của $words là id từ, theo thứ tự cô sắp).
            $order = array_flip(array_keys($words));
            usort($picked, fn (array $a, array $b): int => $order[$a['id']] <=> $order[$b['id']]);
        }

        return array_map($format, $picked);
    }

    /**
     * @param  array<string, mixed>  $base
     * @param  array<string, mixed>  $word
     * @param  array<string, mixed>  $shown
     * @return array<string, mixed>
     */
    private function trueFalse(array $base, array $word, array $shown, string $salt): array
    {
        $correct = $shown['id'] === $word['id'] ? QuestionCatalog::M6_TRUE : QuestionCatalog::M6_FALSE;

        return [
            ...$base,
            'imageUrl' => $word['image_url'],
            'shownWord' => $shown['headword'],
            'proof' => AnswerProof::proof($salt, $correct),
        ];
    }

    /**
     * M1: các từ của vòng (theo thứ tự) và các hình đã xáo. Đáp án đúng của cặp = id hình trùng id từ,
     * chỉ có dấu băm riêng từng cặp.
     *
     * @param  array<string, mixed>  $base
     * @param  list<int>  $wordIds
     * @param  array<int, array{id: int, headword: string, ipa: string, meaning_vi: string, image_url: ?string}>  $words
     * @return array<string, mixed>
     */
    private function pairs(array $base, array $wordIds, array $words, string $salt): array
    {
        $roundWords = array_map(fn (int $id): array => $words[$id], $wordIds);

        // Xáo cho hình không nằm cùng thứ tự với từ (thử vài lần cho khỏi trùng thứ tự).
        $shuffled = $roundWords;
        for ($try = 0; $try < 5; $try++) {
            shuffle($shuffled);
            if (array_column($shuffled, 'id') !== $wordIds) {
                break;
            }
        }

        return [
            ...$base,
            'options' => array_map(fn (array $w): array => ['id' => $w['id'], 'imageUrl' => $w['image_url'], 'label' => $w['meaning_vi']], $shuffled),
            'pairs' => array_map(fn (array $w): array => [
                'wordId' => $w['id'],
                'headword' => $w['headword'],
                'ipa' => $w['ipa'],
                'meaningVi' => $w['meaning_vi'],
                'proof' => AnswerProof::pairProof($salt, $w['id'], $w['id']),
            ], $roundWords),
        ];
    }
}
