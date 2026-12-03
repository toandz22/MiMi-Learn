<?php

declare(strict_types=1);

namespace App\Actions\Media;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Xử lý ảnh tải lên thành WebP rồi lưu vào kho (quy ước dự án: WebP, dưới 200 KB).
 * Chỉ nhận JPG, PNG, WebP (không nhận SVG vì có thể chứa script). Không tin tên file: loại file lấy từ
 * nội dung, tên file lưu là UUID mới.
 *
 * Mặc định (admin, P1.14): một cỡ, giữ tỉ lệ, cạnh dài tối đa 800px.
 * `$square = true` (cô tải ảnh, P1.05): cắt vuông ở giữa, thêm hai cỡ nhỏ `_400` và `_200` cạnh bản chính.
 */
class StoreWordImage
{
    public const MAX_BYTES = 200 * 1024;

    public const MAX_SIDE = 800;

    /** Cỡ nhỏ thêm cho ảnh vuông (lưới C1 dùng 400, hình rất nhỏ dùng 200). */
    public const VARIANT_SIDES = [400, 200];

    /** Chặn ảnh quá nhiều điểm ảnh (giải nén tốn bộ nhớ): 30 megapixel. */
    public const MAX_PIXELS = 30_000_000;

    private const ACCEPTED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    /** @return array{disk: string, path: string, mime: string, size_bytes: int, width: int, height: int} */
    public function handle(UploadedFile $file, string $disk = 'public', bool $square = false): array
    {
        $contents = $file->get();

        return $this->handleContents($contents === false ? '' : $contents, $file->getRealPath() ?: null, $disk, $square);
    }

    /**
     * Xử lý ảnh từ nội dung thô (job trong queue đọc file tạm rồi gọi hàm này).
     *
     * @param  string|null  $path  đường dẫn file thật để đọc cờ xoay EXIF của ảnh JPG (có thể null)
     * @return array{disk: string, path: string, mime: string, size_bytes: int, width: int, height: int}
     */
    public function handleContents(string $contents, ?string $path = null, string $disk = 'public', bool $square = false): array
    {
        $mime = $contents === '' ? null : (new \finfo(FILEINFO_MIME_TYPE))->buffer($contents);
        $size = $contents === '' ? false : @getimagesizefromstring($contents);

        if (! in_array($mime, self::ACCEPTED_MIMES, true) || $size === false || $size[0] * $size[1] > self::MAX_PIXELS) {
            throw $this->invalid();
        }

        $source = @imagecreatefromstring($contents);
        if ($source === false) {
            throw $this->invalid();
        }

        $source = $this->orient($source, $mime === 'image/jpeg' ? $path : null);
        if ($square) {
            $source = $this->cropSquare($source);
        }
        [$webp, $width, $height, $quality] = $this->encodeUnderLimit($source);

        $stem = Str::uuid()->toString();
        $path = "words/{$stem}.webp";
        $this->write($disk, $path, $webp);

        if ($square) {
            foreach (self::VARIANT_SIDES as $side) {
                $this->write($disk, "words/{$stem}_{$side}.webp", $this->encode($this->fit($source, $side), $quality));
            }
        }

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
     * @return array{0: string, 1: int, 2: int, 3: int} nội dung WebP, rộng, cao, chất lượng đã dùng
     */
    private function encodeUnderLimit(\GdImage $source): array
    {
        $side = self::MAX_SIDE;

        do {
            $image = $this->fit($source, $side);
            $width = imagesx($image);
            $height = imagesy($image);

            foreach ([82, 72, 62, 52, 42] as $quality) {
                $webp = $this->encode($image, $quality);

                if (strlen($webp) <= self::MAX_BYTES) {
                    return [$webp, $width, $height, $quality];
                }
            }

            $side = (int) floor($side * 0.8);
        } while ($side >= 160);

        throw $this->invalid();
    }

    /**
     * Ghi file và KIỂM kết quả: kho `public` đặt `throw => false` nên ghi lỗi (thường do thư mục `storage/`
     * thuộc user khác, như Apache `www-data` và CLI) chỉ trả `false`, không báo lỗi. Không kiểm thì DB ghi
     * "đã có ảnh" nhưng file không tồn tại.
     */
    private function write(string $disk, string $path, string $contents): void
    {
        if (! Storage::disk($disk)->put($path, $contents)) {
            throw new \RuntimeException("Không ghi được ảnh vào kho `{$disk}` ({$path}). Kiểm quyền ghi của thư mục storage/app/public.");
        }
    }

    private function encode(\GdImage $image, int $quality): string
    {
        ob_start();
        imagewebp($image, null, $quality);

        return (string) ob_get_clean();
    }

    /** Cắt vuông ở giữa (cạnh bằng cạnh ngắn của ảnh). */
    private function cropSquare(\GdImage $image): \GdImage
    {
        $width = imagesx($image);
        $height = imagesy($image);
        $side = min($width, $height);

        if ($width === $height) {
            return $image;
        }

        $cropped = imagecrop($image, [
            'x' => intdiv($width - $side, 2),
            'y' => intdiv($height - $side, 2),
            'width' => $side,
            'height' => $side,
        ]);

        return $cropped !== false ? $cropped : $image;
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
