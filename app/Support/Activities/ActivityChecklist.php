<?php

declare(strict_types=1);

namespace App\Support\Activities;

use App\Models\Activity;
use App\Models\Word;
use Illuminate\Support\Collection;

/**
 * "Kiểm tra trước khi giao" ở D7 và cổng xuất bản. Một nguồn duy nhất cho cả giao diện lẫn PublishActivity.
 *
 * Cổng cứng (chặn xuất bản): ít nhất MIN_WORDS_TO_PUBLISH từ và ít nhất một trò còn hợp bài.
 * Thiếu hình hoặc giọng chỉ là cảnh báo kèm liên kết tới từ thiếu: trò cần hình đã tự bị mờ ở D6,
 * nên bài vẫn xuất bản được với các trò còn lại.
 */
final class ActivityChecklist
{
    public const MIN_WORDS_TO_PUBLISH = 3;

    /**
     * @return array{
     *     word_count: int,
     *     images: array{have: int, total: int, missing: list<array{id: int, headword: string}>},
     *     voice: array{have: int, total: int, accent: string, missing: list<array{id: int, headword: string}>},
     *     availability: array<string, array{available: bool, reasons: list<array{code: string, count?: int, min?: int}>}>,
     *     games: list<string>,
     *     can_publish: bool,
     *     blockers: list<string>
     * }
     */
    public static function for(Activity $activity): array
    {
        $activity->loadMissing('words.media.license');
        /** @var Collection<int, Word> $words */
        $words = $activity->words;
        $accent = $activity->default_accent;

        $missingImages = self::brief($words->filter(fn (Word $word): bool => $word->publicImage() === null));
        $missingVoice = self::brief($words->filter(fn (Word $word): bool => ! GameCatalog::wordHasVoice($word, $accent)));
        $games = GameCatalog::playable($words, $accent, $activity->games);

        $blockers = [];
        if ($words->count() < self::MIN_WORDS_TO_PUBLISH) {
            $blockers[] = 'min_words';
        }
        if ($games === []) {
            $blockers[] = 'no_games';
        }

        return [
            'word_count' => $words->count(),
            'images' => ['have' => $words->count() - count($missingImages), 'total' => $words->count(), 'missing' => $missingImages],
            'voice' => ['have' => $words->count() - count($missingVoice), 'total' => $words->count(), 'accent' => $accent->value, 'missing' => $missingVoice],
            'availability' => GameCatalog::availability($words, $accent),
            'games' => $games,
            'can_publish' => $blockers === [],
            'blockers' => $blockers,
        ];
    }

    /**
     * @param  Collection<int, Word>  $words
     * @return list<array{id: int, headword: string}>
     */
    private static function brief(Collection $words): array
    {
        return $words->map(fn (Word $word): array => ['id' => $word->getKey(), 'headword' => $word->headword])->values()->all();
    }
}
