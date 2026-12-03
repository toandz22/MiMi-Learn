<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\AgeBand;
use App\Enums\LicenseType;
use App\Enums\MediaType;
use App\Enums\WordMediaSource;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Topic;
use App\Models\Unit;
use App\Models\Word;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Đổ 100 từ mẫu (5 chủ đề) kèm ảnh placeholder và giấy phép mẫu.
 * Chỉ là dữ liệu demo cho P0.06: ảnh là một hình SVG giả do chính hệ thống tạo (license "self_made"),
 * KHÔNG dùng ảnh thật chưa rõ giấy phép. Chạy lại nhiều lần không tạo trùng.
 */
class WordSeeder extends Seeder
{
    private const PLACEHOLDER_PATH = 'placeholders/word.svg';

    /** Mã rút gọn trong data/words.php → nhóm tuổi. */
    private const AGES = [
        'y' => [AgeBand::Age2To4, AgeBand::Age5To7],
        'm' => [AgeBand::Age5To7, AgeBand::Age8To10],
    ];

    /**
     * Chủ đề của C6 chưa có từ mẫu (P1.05): để select "Chủ đề" đủ 10 lựa chọn như spec, cô thêm từ vào được ngay.
     * Thứ tự tiếp sau 5 chủ đề có từ mẫu.
     */
    private const EXTRA_TOPICS = [
        'numbers' => ['Số đếm', 'Numbers'],
        'body' => ['Cơ thể', 'Body'],
        'objects' => ['Đồ vật', 'Objects'],
        'weather' => ['Thời tiết', 'Weather'],
        'jobs' => ['Nghề nghiệp', 'Jobs'],
    ];

    public function run(): void
    {
        $size = $this->ensurePlaceholderImage();

        /** @var array<string, array{name_vi: string, name_en: string, words: list<array<int, string>>}> $data */
        $data = require __DIR__.'/data/words.php';

        DB::transaction(function () use ($data, $size): void {
            $order = 0;
            foreach ($data as $slug => $topicData) {
                $topic = Topic::updateOrCreate(
                    ['slug' => $slug],
                    ['name_vi' => $topicData['name_vi'], 'name_en' => $topicData['name_en'], 'sort_order' => ++$order],
                );

                // Mỗi chủ đề mẫu có một unit mẫu để thử bộ lọc unit ở C1 (P1.04). Unit thật do người làm nội dung nhập (P0.07).
                $unit = Unit::updateOrCreate(
                    ['owner_id' => null, 'curriculum' => 'Mimi Learn (mẫu)', 'name' => "Unit {$order}: {$topicData['name_en']}"],
                    ['sort_order' => $order],
                );

                foreach ($topicData['words'] as $row) {
                    [$headword, $pos, $ipa, $meaning, $ages] = $row;

                    $word = Word::updateOrCreate(
                        ['headword' => $headword, 'topic_id' => $topic->id, 'owner_id' => null],
                        [
                            'pos' => $pos,
                            'spelling_us' => $row[5] ?? null,
                            'ipa_gb' => $ipa,
                            'meaning_vi' => $meaning,
                            'unit_id' => $unit->id,
                            'age_bands' => self::AGES[$ages],
                            'status' => WordStatus::Approved,
                            'visibility' => WordVisibility::Shared,
                        ],
                    );

                    if ($word->media()->doesntExist()) {
                        $this->attachPlaceholderImage($word, $size);
                    }
                }
            }

            foreach (self::EXTRA_TOPICS as $slug => [$nameVi, $nameEn]) {
                Topic::updateOrCreate(['slug' => $slug], ['name_vi' => $nameVi, 'name_en' => $nameEn, 'sort_order' => ++$order]);
            }
        });
    }

    /** Tạo (nếu chưa có) một hình SVG giả dùng chung; trả về kích thước byte. */
    private function ensurePlaceholderImage(): int
    {
        $disk = Storage::disk('public');

        if (! $disk->exists(self::PLACEHOLDER_PATH)) {
            $disk->put(self::PLACEHOLDER_PATH, <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" rx="48" fill="#dc71a5"/>
  <circle cx="200" cy="190" r="90" fill="#64bbb8"/>
  <text x="200" y="225" font-size="100" font-family="sans-serif" text-anchor="middle" fill="#3D0F26">?</text>
</svg>
SVG);
        }

        return $disk->size(self::PLACEHOLDER_PATH);
    }

    /** Mỗi ảnh có đúng một giấy phép (nguyên tắc 3): license tạo trước, media trỏ vào. */
    private function attachPlaceholderImage(Word $word, int $size): void
    {
        $license = AssetLicense::create([
            'license' => LicenseType::SelfMade,
            'author' => 'Mimi Learn (dữ liệu mẫu)',
            'source' => 'Mimi Learn',
            'attribution_required' => false,
            'checked_at' => now(),
        ]);

        $media = MediaAsset::create([
            'type' => MediaType::Image,
            'disk' => 'public',
            'path' => self::PLACEHOLDER_PATH,
            'mime' => 'image/svg+xml',
            'size_bytes' => $size,
            'width' => 400,
            'height' => 400,
            'asset_license_id' => $license->id,
        ]);

        $word->media()->attach($media->id, [
            'is_primary' => true,
            'source' => WordMediaSource::Uploaded->value,
        ]);
    }
}
