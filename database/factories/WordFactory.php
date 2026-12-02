<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\AgeBand;
use App\Enums\PartOfSpeech;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\Topic;
use App\Models\Word;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Word> */
class WordFactory extends Factory
{
    public function definition(): array
    {
        return [
            'headword' => fake()->unique()->lexify('word-????'),
            'pos' => PartOfSpeech::Noun,
            'spelling_us' => null,
            'ipa_gb' => '/wɜːd/',
            'ipa_us' => null,
            'meaning_vi' => 'từ mẫu',
            'example_sentence' => null,
            'example_vi' => null,
            'topic_id' => Topic::factory(),
            'unit_id' => null,
            'age_bands' => [AgeBand::Age2To4, AgeBand::Age5To7],
            'status' => WordStatus::Approved,
            'owner_id' => null,
            'visibility' => WordVisibility::Shared,
        ];
    }

    /** Từ do một cô thêm: riêng tư và chờ duyệt. */
    public function ownedBy(int $userId): static
    {
        return $this->state(fn () => [
            'owner_id' => $userId,
            'visibility' => WordVisibility::Private,
            'status' => WordStatus::PendingReview,
        ]);
    }
}
