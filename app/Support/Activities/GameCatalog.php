<?php

declare(strict_types=1);

namespace App\Support\Activities;

use App\Enums\Accent;
use App\Models\Word;
use App\Support\Play\QuestionCatalog;
use Illuminate\Support\Collection;

/**
 * Các trò chơi cô chọn được ở D6 và điều kiện bật trò (docs/games.md mục 5, "cần gì").
 * Chỉ trả MÃ lý do; chữ tiếng Việt nằm ở giao diện (resources/js/lang/vi/activities.ts).
 *
 * Điều kiện của một từ để chơi trò: hình hiển thị được (`Word::publicImage`, nguyên tắc 3: hình phải rõ giấy phép)
 * và giọng đọc. Số từ tối thiểu lấy từ QuestionCatalog (nguồn duy nhất, cũng là chỗ khung chạy dùng).
 */
final class GameCatalog
{
    /** Thứ tự học: làm quen → nghe → ghép → đúng/sai → chữ. Chuỗi trò của bài luôn theo thứ tự này. */
    public const ORDER = ['N2', 'N1', 'M1', 'M6', 'L1'];

    /** Chuỗi trò gợi ý khi vừa tạo bài (lọc theo trò hợp bài). */
    public const DEFAULT_CHAIN = ['N2', 'N1', 'M1'];

    /** @var array<string, list<string>> */
    private const REQUIRES = [
        'N2' => [],
        'N1' => ['images', 'voice'],
        // M1 chỉ ghi "từ 3 từ trở lên" ở D6, nhưng ghép từ với HÌNH nên cũng cần hình [Suy ra].
        'M1' => ['images'],
        'M6' => ['images'],
        'L1' => [],
    ];

    /**
     * Giọng đọc của một từ. Phase 1 giọng là `speechSynthesis` của trình duyệt, đọc được mọi từ có chữ;
     * P2.05 (giọng cloud, ghi âm của cô) sẽ đổi chỗ này để kiểm file âm thanh thật.
     */
    public static function wordHasVoice(Word $word, Accent $accent): bool
    {
        return $word->headword !== '';
    }

    /**
     * @param  Collection<int, Word>  $words  đã nạp `media.license`
     * @return array<string, array{available: bool, reasons: list<array{code: string, count?: int, min?: int}>}>
     */
    public static function availability(Collection $words, Accent $accent): array
    {
        $count = $words->count();
        $missingImages = $words->filter(fn (Word $word): bool => $word->publicImage() === null)->count();
        $missingVoice = $words->filter(fn (Word $word): bool => ! self::wordHasVoice($word, $accent))->count();

        $result = [];
        foreach (self::ORDER as $code) {
            $reasons = [];
            $min = QuestionCatalog::MIN_WORDS[$code];
            if ($count < $min) {
                $reasons[] = ['code' => 'min_words', 'min' => $min, 'count' => $count];
            }
            if (in_array('images', self::REQUIRES[$code], true) && $missingImages > 0) {
                $reasons[] = ['code' => 'missing_images', 'count' => $missingImages];
            }
            if (in_array('voice', self::REQUIRES[$code], true) && $missingVoice > 0) {
                $reasons[] = ['code' => 'missing_voice', 'count' => $missingVoice];
            }
            $result[$code] = ['available' => $reasons === [], 'reasons' => $reasons];
        }

        return $result;
    }

    /**
     * Chuỗi trò thật sự chơi được: các trò cô chọn, còn hợp bài, theo thứ tự học.
     *
     * @param  Collection<int, Word>  $words
     * @param  array<int, mixed>|null  $selected
     * @return list<string>
     */
    public static function playable(Collection $words, Accent $accent, ?array $selected): array
    {
        $availability = self::availability($words, $accent);

        return array_values(array_filter(
            self::ORDER,
            fn (string $code): bool => in_array($code, (array) $selected, true) && $availability[$code]['available'],
        ));
    }

    /**
     * Chuỗi trò gợi ý cho bài mới: chuỗi mặc định lọc theo trò hợp bài, không có thì trò hợp đầu tiên.
     *
     * @param  Collection<int, Word>  $words
     * @return list<string>
     */
    public static function suggested(Collection $words, Accent $accent): array
    {
        $chain = self::playable($words, $accent, self::DEFAULT_CHAIN);
        if ($chain !== []) {
            return $chain;
        }

        $availability = self::availability($words, $accent);
        $first = array_values(array_filter(self::ORDER, fn (string $code): bool => $availability[$code]['available']));

        return array_slice($first, 0, 1);
    }
}
