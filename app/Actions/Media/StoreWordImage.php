<?php

declare(strict_types=1);

namespace App\Actions\Media;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Xử lý ảnh tải lên thành WebP rồi lưu vào kho (quy ước dự án: WebP, dưới 200 KB).
 * Chỉ nhận JPG, PNG, WebP (không nhận SVG vì có thể chứa script). Bản đầu một cỡ (cạnh dài tối đa 800px);
 * nhiều cỡ để P1.05 làm cùng luồng cô tải ảnh.
 */
class StoreWordImage
{
    public const MAX_BYTES = 200 * 1024;

    public const MAX_SIDE = 800;

    private const ACCEPTED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    /** @return array{disk: string, path: string, mime: string, size_bytes: int, width: int, height: int} */
    public function handle(UploadedFile $file, string $disk = 'public'): array
    {
        $contents = $file->get();
        $mime = $contents === false ? null : (new \finfo(FILEINFO_MIME_TYPE))->buffer($contents);

        if ($contents === false || ! in_array($mime, self::ACCEPTED_MIMES, true)) {
            throw $this->invalid();
        }

        $source = @imagecreatefromstring($contents);
        if ($source === false) {
            throw $this->invalid();
        }

        $source = $this->orient($source, $mime === 'image/jpeg' ? $file->getRealPath() : null);
        [$webp, $width, $height] = $this->encodeUnderLimit($source);

        $path = 'words/'.Str::uuid()->toString().'.webp';
        Storage::disk($disk)->put($path, $webp);

        return [
            'disk' => $disk,
            'path' => $path,
            'mime' => 'image/webp',
            'size_bytes' => strlen($webp),
            'width' => $width,
            'height' => $height,
        ];
    }

    /**
     * Thu nhỏ về tối đa MAX_SIDE rồi hạ chất lượng dần; nếu vẫn quá 200 KB thì thu nhỏ thêm.
     *
     * @return array{0: string, 1: int, 2: int}
     */
    private function encodeUnderLimit(\GdImage $source): array
    {
        $side = self::MAX_SIDE;

        do {
            $image = $this->fit($source, $side);
            $width = imagesx($image);
            $height = imagesy($image);

            foreach ([82, 72, 62, 52, 42] as $quality) {
                ob_start();
                imagewebp($image, null, $quality);
                $webp = (string) ob_get_clean();

                if (strlen($webp) <= self::MAX_BYTES) {
                    return [$webp, $width, $height];
                }
            }

            $side = (int) floor($side * 0.8);
        } while ($side >= 160);

        throw $this->invalid();
    }

    private function fit(\GdImage $source, int $maxSide): \GdImage
    {
        $width = imagesx($source);
        $height = imagesy($source);
        $scale = min(1, $maxSide / max($width, $height));
        $newWidth = max(1, (int) round($width * $scale));
        $newHeight = max(1, (int) round($height * $scale));

        $target = imagecreatetruecolor($newWidth, $newHeight);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        imagefill($target, 0, 0, (int) imagecolorallocatealpha($target, 255, 255, 255, 127));
        imagecopyresampled($target, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

        return $target;
    }

    /** Ảnh chụp bằng điện thoại thường nằm nghiêng và dựa vào cờ EXIF để xoay đúng. */
    private function orient(\GdImage $image, ?string $jpegPath): \GdImage
    {
        if ($jpegPath === null || ! function_exists('exif_read_data')) {
            return $image;
        }

        $exif = @exif_read_data($jpegPath);
        $angle = match ($exif['Orientation'] ?? 1) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $image;
        }

        return imagerotate($image, $angle, 0) ?: $image;
    }

    private function invalid(): ValidationException
    {
        return ValidationException::withMessages(['image' => __('admin.image.invalid')]);
    }
}
