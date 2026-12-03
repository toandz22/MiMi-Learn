<?php

declare(strict_types=1);

namespace App\Support\Words;

use App\Models\AssetLicense;
use App\Models\Unit;
use App\Models\User;
use App\Models\Word;

/**
 * Dữ liệu một từ gửi sang giao diện cô (C1 thẻ từ, C2 chi tiết).
 * Không đưa `owner_id`, id của cô khác hay đường dẫn nội bộ ra ngoài; hình chỉ hiện khi giấy phép rõ ràng.
 * Cần nạp trước with(['topic', 'unit', 'media.license']).
 */
class WordPresenter
{
    /**
     * Thẻ từ ở lưới C1.
     *
     * @return array<string, mixed>
     */
    public function card(Word $word, User $viewer): array
    {
        $image = $word->publicImage();

        return [
            'id' => $word->getKey(),
            'headword' => $word->headword,
            // Chính tả Mỹ chỉ gửi khi khác chính tả Anh (color/colour); không thì nghe giọng Mỹ vẫn đọc headword.
            'spelling_us' => $this->differentSpelling($word),
            'ipa_gb' => $word->ipa_gb,
            'ipa_us' => $word->ipa_us,
            'meaning_vi' => $word->meaning_vi,
            'topic' => $word->topic?->name_vi,
            'age_bands' => $word->age_bands->map(fn ($band) => $band->value)->values()->all(),
            'image_url' => $image?->url(),
            // Cỡ nhỏ cho lưới (ảnh cô tải lên có sẵn `_400`); không có thì là chính ảnh.
            'image_thumb_url' => $image?->variantUrl(400),
            'image_width' => $image?->width,
            'image_height' => $image?->height,
            'missing_image' => $image === null,
            // processing = ảnh đang xử lý trong queue; failed = xử lý lỗi. Chỉ chủ từ thấy (từ chung không có).
            'image_state' => $word->owner_id !== null && $word->owner_id === $viewer->getKey() ? $word->image_state : null,
            'is_own' => $word->owner_id !== null && $word->owner_id === $viewer->getKey(),
        ];
    }

    /**
     * Trang chi tiết C2: thẻ từ cộng câu ví dụ, unit và khối nguồn hình.
     *
     * @return array<string, mixed>
     */
    public function detail(Word $word, User $viewer): array
    {
        $image = $word->publicImage();

        return [
            ...$this->card($word, $viewer),
            'example_sentence' => $word->example_sentence,
            'example_vi' => $word->example_vi,
            'unit' => $word->unit instanceof Unit ? $word->unit->name : null,
            'status' => $word->status->value,
            'license' => $image === null ? null : $this->license($image->license),
        ];
    }

    /**
     * Dữ liệu điền sẵn vào form sửa từ (C6). Chỉ gọi cho từ của chính cô.
     *
     * @return array<string, mixed>
     */
    public function form(Word $word, User $viewer): array
    {
        return [
            ...$this->card($word, $viewer),
            'pos' => $word->pos->value,
            'example_sentence' => $word->example_sentence ?? '',
            'example_vi' => $word->example_vi ?? '',
            'topic_id' => $word->topic_id !== null ? (string) $word->topic_id : '',
            'unit_id' => $word->unit_id !== null ? (string) $word->unit_id : '',
            'ipa_gb' => $word->ipa_gb ?? '',
        ];
    }

    /**
     * Khối nguồn hình. Đường dẫn nguồn chỉ nhận http(s) để không bao giờ thành liên kết `javascript:`.
     *
     * @return array<string, mixed>
     */
    private function license(AssetLicense $license): array
    {
        $sourceUrl = $license->source_url;

        return [
            'type' => $license->license->value,
            'author' => $license->author,
            'source' => $license->source,
            'source_url' => is_string($sourceUrl) && preg_match('#^https?://#i', $sourceUrl) === 1 ? $sourceUrl : null,
            'attribution_required' => $license->attribution_required || $license->requiresAttribution(),
            'attribution_text' => $license->attribution_text,
        ];
    }

    private function differentSpelling(Word $word): ?string
    {
        $us = $word->spelling_us;

        return filled($us) && mb_strtolower($us) !== mb_strtolower($word->headword) ? $us : null;
    }
}
