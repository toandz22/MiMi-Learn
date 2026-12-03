/**
 * Chuẩn bị ảnh cô chọn trước khi tải lên (C6, P1.05).
 * Máy chủ vẫn kiểm lại và xử lý (cắt vuông, nén, WebP); bước này chỉ để ảnh chụp từ điện thoại (3–8 MB)
 * lên nhanh trên mạng yếu và không vướng giới hạn tải tệp của máy chủ.
 */

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Khớp SaveWordRequest::MAX_IMAGE_KB. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Ảnh nhỏ hơn mức này giữ nguyên, không vẽ lại. */
const KEEP_BELOW_BYTES = 1.5 * 1024 * 1024;

/** Cạnh dài tối đa sau khi thu nhỏ; đủ cho bản chính 800px của máy chủ. */
const MAX_SIDE = 1600;

export type ImageProblem = 'badType' | 'tooLarge';

export function checkImageFile(file: Pick<File, 'type' | 'size'>): ImageProblem | null {
    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return 'badType';
    if (file.size > MAX_IMAGE_BYTES) return 'tooLarge';

    return null;
}

/** Kích thước sau thu nhỏ, giữ tỉ lệ; ảnh đã nhỏ hơn `maxSide` giữ nguyên. */
export function fitWithin(width: number, height: number, maxSide: number = MAX_SIDE): { width: number; height: number } {
    const scale = Math.min(1, maxSide / Math.max(width, height));

    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Thu nhỏ ảnh lớn thành JPG (đã xoay đúng chiều theo EXIF). Lỗi bất kỳ thì trả lại tệp gốc để máy chủ tự xử lý.
 */
export async function prepareImage(file: File): Promise<File> {
    if (file.size <= KEEP_BELOW_BYTES || typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const { width, height } = fitWithin(bitmap.width, bitmap.height);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        if (!context) return file;
        // JPG không có nền trong suốt: tô trắng trước (ảnh PNG trong suốt không thành nền đen).
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
        if (!blob || blob.size >= file.size) return file;

        return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
    } catch {
        return file;
    }
}
