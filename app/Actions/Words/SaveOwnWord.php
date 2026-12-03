<?php

declare(strict_types=1);

namespace App\Actions\Words;

use App\Enums\LicenseType;
use App\Enums\WordStatus;
use App\Enums\WordVisibility;
use App\Jobs\ProcessWordImage;
use App\Models\AssetLicense;
use App\Models\User;
use App\Models\Word;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Cô thêm hoặc sửa từ riêng trong "Từ của cô" (C6, P1.05).
 *
 * Từ luôn riêng tư (visibility private) và thuộc về cô; gửi lên kho chung là việc ở phase sau.
 * Ảnh tải lên được giữ ở kho riêng và xử lý trong queue (ProcessWordImage). Giấy phép "cô xác nhận" tạo
 * cùng lúc với từ, nên hình không bao giờ vào kho thiếu giấy phép. Controller phải bảo đảm cô đã tích
 * "Tôi được phép dùng ảnh tải lên này" trước khi gọi (FormRequest).
 */
class SaveOwnWord
{
    /** @var list<string> */
    private const FIELDS = [
        'headword', 'pos', 'ipa_gb', 'meaning_vi', 'example_sentence', 'example_vi', 'topic_id', 'unit_id', 'age_bands',
    ];

    /** @param array<string, mixed> $data */
    public function handle(User $teacher, ?Word $word, array $data, ?UploadedFile $image = null): Word
    {
        $queued = null;

        $word = DB::transaction(function () use ($teacher, $word, $data, $image, &$queued): Word {
            $word ??= new Word;

            $word->fill(Arr::only($data, self::FIELDS));
            if (! $word->exists) {
                $word->owner_id = $teacher->getKey();
                $word->visibility = WordVisibility::Private;
                // Từ riêng chưa gửi kho chung không có gì để duyệt: dùng được ngay trong bài của cô.
                $word->status = WordStatus::Approved;
            }

            if ($image !== null) {
                $word->image_state = 'processing';
            }
            $word->save();

            if ($image !== null) {
                $license = AssetLicense::create([
                    'license' => LicenseType::SelfMade,
                    // Tên cô làm tác giả để giấy phép "rõ ràng" (AssetLicense::clarityProblems); tên bé không bao giờ vào đây.
                    'author' => $teacher->name,
                    'source' => 'Cô xác nhận quyền dùng ảnh',
                    'attribution_required' => false,
                ]);

                // store() đặt tên theo nội dung, không dùng tên file do trình duyệt gửi.
                $tempPath = $image->store('word-uploads', 'local');
                if ($tempPath === false) {
                    // Không ghi được file tạm (thường do quyền thư mục storage/): hủy cả lần lưu, không để từ "đang xử lý" mãi.
                    throw ValidationException::withMessages(['image' => __('words.image.upload_failed')]);
                }
                $queued = new ProcessWordImage($word->getKey(), $tempPath, $license->getKey(), $teacher->getKey());
            }

            return $word;
        });

        if ($queued !== null) {
            dispatch($queued);
        }

        return $word;
    }
}
