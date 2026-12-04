import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyText } from './clipboard';

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('copyText', () => {
    it('dùng navigator.clipboard khi có', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });

        await expect(copyText('link')).resolves.toBe(true);
        expect(writeText).toHaveBeenCalledWith('link');
    });

    it('clipboard bị chặn thì dự phòng bằng execCommand', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) } });
        const exec = vi.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', { value: exec, configurable: true });

        await expect(copyText('link')).resolves.toBe(true);
        expect(exec).toHaveBeenCalledWith('copy');
        expect(document.querySelector('textarea')).toBeNull(); // ô tạm đã gỡ
    });

    it('không có clipboard thì dự phòng; cả hai đều hỏng thì trả false (không ném lỗi)', async () => {
        vi.stubGlobal('navigator', {});
        Object.defineProperty(document, 'execCommand', { value: vi.fn().mockReturnValue(false), configurable: true });

        await expect(copyText('link')).resolves.toBe(false);
    });
});
