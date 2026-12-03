import { describe, expect, it } from 'vitest';

import { checkImageFile, fitWithin, MAX_IMAGE_BYTES } from './prepare-image';

describe('checkImageFile', () => {
    it('nhận JPG, PNG, WebP', () => {
        for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
            expect(checkImageFile({ type, size: 1000 })).toBeNull();
        }
    });

    it('từ chối SVG, GIF, PDF và tệp không rõ loại', () => {
        for (const type of ['image/svg+xml', 'image/gif', 'application/pdf', '']) {
            expect(checkImageFile({ type, size: 1000 })).toBe('badType');
        }
    });

    it('từ chối ảnh quá 10 MB', () => {
        expect(checkImageFile({ type: 'image/jpeg', size: MAX_IMAGE_BYTES })).toBeNull();
        expect(checkImageFile({ type: 'image/jpeg', size: MAX_IMAGE_BYTES + 1 })).toBe('tooLarge');
    });
});

describe('fitWithin', () => {
    it('thu nhỏ theo cạnh dài, giữ tỉ lệ', () => {
        expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
        expect(fitWithin(3000, 6000)).toEqual({ width: 800, height: 1600 });
    });

    it('ảnh đã nhỏ thì giữ nguyên, không phóng to', () => {
        expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
    });
});
