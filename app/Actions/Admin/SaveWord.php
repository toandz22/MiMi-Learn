<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Actions\Media\StoreWordImage;
use App\Enums\LicenseType;
use App\Enums\MediaType;
use App\Enums\WordMediaSource;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Exceptions\ImageNotPublishable;
use App\Models\AssetLicense;
use App\Models\MediaAsset;
use App\Models\Word;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Lưu một từ chung từ form I3: thông tin từ, hình (thay hình), giấy phép của hình, trạng thái.
 * Toàn bộ trong một transaction: nếu không công khai được thì không lưu gì.
 */
class SaveWord
{
    public function __construct(
        private readonly StoreWordImage $images,
        private readonly ApproveWord $approve,
    ) {}

    /**
     * @param  array<string, mixed>  $data  headword, pos, ipa_gb, meaning_vi, topic_id, age_bands, status,
     *                                      license, author, source_url, attribution_required
     *
     * @throws ImageNotPublishable
     * @throws ValidationException
     */
    public function handle(?Word $word, array $data, ?UploadedFile $image = null): Word
    {
        return DB::transaction(function () use ($word, $data, $image): Word {
            $isNew = $word === null;
            $word ??= new Word;
            $wasApproved = ! $isNew && $word->status === WordStatus::Approved;
            $requested = WordStatus::from((string) ($data['status'] instanceof WordStatus ? $data['status']->value : $data['status']));
            $wantsApproved = $requested === WordStatus::Approved;

            // Thay hình trên từ đã duyệt: hình mới phải được duyệt lại, không giữ nguyên "đã duyệt".
            if ($image !== null && $wasApproved && $wantsApproved) {
                $requested = WordStatus::PendingReview;
                $wantsApproved = false;
            }

            $word->fill(Arr::only($data, ['headword', 'pos', 'ipa_gb', 'meaning_vi', 'topic_id', 'age_bands']));
            if ($isNew) {
                $word->owner_id = null; // từ chung
                $word->visibility = WordVisibility::Shared;
            }
            // Trạng thái approved chỉ được đặt bởi ApproveWord, sau khi kiểm tra hình và giấy phép.
            $word->status = $wantsApproved ? ($wasApproved ? WordStatus::Approved : WordStatus::PendingReview) : $requested;
            $word->save();

            $mediaChanged = $this->saveImageAndLicense($word, $data, $image);

            if ($wantsApproved) {
                $this->approve->handle($word, stampChecked: ! $wasApproved || $mediaChanged);
            }

            return $word;
        });
    }

    /** @param array<string, mixed> $data */
    private function saveImageAndLicense(Word $word, array $data, ?UploadedFile $image): bool
    {
        $word->load('media.license');
        $current = $word->primaryImage();
        $attributes = $this->licenseAttributes($data);

        if ($image !== null) {
            if ($attributes['license'] === null) {
                throw ValidationException::withMessages(['license' => __('admin.image.license_required')]);
            }

            $license = AssetLicense::create($attributes);
            $asset = MediaAsset::create([
                ...$this->images->handle($image),
                'type' => MediaType::Image,
                'owner_id' => null,
                'asset_license_id' => $license->id,
            ]);

            // Hình cũ chỉ được gỡ khỏi từ; dòng media và giấy phép cũ giữ lại để truy vết.
            if ($current !== null) {
                $word->media()->detach($current->id);
            }
            $word->media()->attach($asset->id, ['is_primary' => true, 'source' => WordMediaSource::Uploaded->value]);
            $word->unsetRelation('media');

            return true;
        }

        if ($current === null || $attributes['license'] === null) {
            return false;
        }

        $license = $current->license;
        if (! $license->fill($attributes)->isDirty()) {
            return false;
        }

        // Đổi giấy phép thì phải kiểm tra lại.
        $license->checked_at = null;

        if ($license->mediaAssets()->count() > 1) {
            // Giấy phép dùng chung nhiều hình: tách riêng cho hình này, không đổi nhầm hình khác.
            $copy = $license->replicate();
            $copy->save();
            $current->forceFill(['asset_license_id' => $copy->id])->save();
        } else {
            $license->save();
        }
        $word->unsetRelation('media');

        return true;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{license: ?LicenseType, author: ?string, source_url: ?string, attribution_required: bool}
     */
    private function licenseAttributes(array $data): array
    {
        $license = $data['license'] ?? null;
        $license = $license instanceof LicenseType ? $license : (filled($license) ? LicenseType::from((string) $license) : null);

        $required = $license === LicenseType::CcBy || $license === LicenseType::CcBySa
            || (bool) ($data['attribution_required'] ?? false);

        return [
            'license' => $license,
            'author' => filled($data['author'] ?? null) ? trim((string) $data['author']) : null,
            'source_url' => filled($data['source_url'] ?? null) ? trim((string) $data['source_url']) : null,
            'attribution_required' => $required,
        ];
    }
}
