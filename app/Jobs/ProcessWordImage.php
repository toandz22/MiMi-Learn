<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Actions\Media\StoreWordImage;
use App\Enums\MediaType;
use App\Enums\WordMediaSource;
use App\Models\MediaAsset;
use App\Models\Word;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * Xử lý ảnh cô tải lên (P1.05): cắt vuông, nén, WebP nhiều cỡ, dưới 200 KB, rồi gắn vào từ.
 * File gốc nằm ở kho riêng (disk `local`, ngoài web) cho tới khi xử lý xong; xong hay lỗi đều xóa file gốc.
 * Giấy phép ("cô xác nhận") đã tạo cùng lúc với từ nên media không bao giờ thiếu giấy phép.
 */
class ProcessWordImage implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public function __construct(
        public readonly int $wordId,
        public readonly string $tempPath,
        public readonly int $licenseId,
        public readonly int $ownerId,
    ) {}

    public function handle(StoreWordImage $images): void
    {
        $word = Word::query()->find($this->wordId);
        $disk = Storage::disk('local');

        // Từ đã bị xóa thì không còn gì để làm.
        if ($word === null) {
            $disk->delete($this->tempPath);

            return;
        }

        // File gốc mất (worker chạy trên máy/thư mục khác web): báo lỗi để cô tải lại, không để từ "đang xử lý" mãi.
        if (! $disk->exists($this->tempPath)) {
            $this->markFailed();

            return;
        }

        try {
            $stored = $images->handleContents((string) $disk->get($this->tempPath), $disk->path($this->tempPath), 'public', square: true);
        } catch (ValidationException) {
            $this->markFailed();

            return;
        }

        DB::transaction(function () use ($word, $stored): void {
            $asset = MediaAsset::create([
                ...$stored,
                'type' => MediaType::Image,
                'owner_id' => $this->ownerId,
                'asset_license_id' => $this->licenseId,
            ]);

            $this->detachCurrentImage($word);
            $word->media()->attach($asset->id, ['is_primary' => true, 'source' => WordMediaSource::Uploaded->value]);
            $word->forceFill(['image_state' => null])->save();
        });

        $disk->delete($this->tempPath);
    }

    /** Hết số lần thử (hoặc lỗi bất ngờ): báo "Xử lý ảnh lỗi" để cô tải ảnh khác, dọn file gốc. */
    public function failed(?\Throwable $exception = null): void
    {
        $this->markFailed();
    }

    private function markFailed(): void
    {
        Word::query()->whereKey($this->wordId)->update(['image_state' => 'failed']);
        Storage::disk('local')->delete($this->tempPath);
    }

    /**
     * Thay hình: hình cũ chỉ gỡ khỏi từ này. File và dòng media cũ chỉ xóa khi do chính cô tải lên
     * và không còn từ nào dùng (từ nhân bản về "Từ của cô" dùng chung hình với từ gốc).
     */
    private function detachCurrentImage(Word $word): void
    {
        $word->load('media');

        foreach ($word->media as $old) {
            if ($old->type !== MediaType::Image) {
                continue;
            }

            $word->media()->detach($old->id);

            if ($old->owner_id === $this->ownerId && ! $old->words()->exists()) {
                $this->deleteFiles($old);
                $old->delete();
            }
        }
    }

    private function deleteFiles(MediaAsset $asset): void
    {
        $disk = Storage::disk($asset->disk);
        $disk->delete($asset->path);

        if (str_ends_with($asset->path, '.webp')) {
            $stem = substr($asset->path, 0, -5);
            foreach (StoreWordImage::VARIANT_SIDES as $side) {
                $disk->delete("{$stem}_{$side}.webp");
            }
        }
    }
}
