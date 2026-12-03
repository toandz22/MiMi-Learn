import { defineConfig } from '@playwright/test';

/**
 * Kiểm thử luồng chính bằng trình duyệt thật (P1.09 làm phần màn chơi; P1.17 mở rộng cho cả luồng cô giáo).
 * Chạy trên máy local đang có Apache `http://mimi.test` (đổi bằng E2E_BASE_URL) và đã `php artisan migrate --seed`
 * + `npm run build`. `APP_ENV=local` vì dùng /dev/play. Lệnh: `npm run e2e`.
 * Hai khung: điện thoại 390×844 và laptop 1440×900 (quyết định đã chốt: một bản responsive).
 */
export default defineConfig({
    testDir: './e2e',
    timeout: 90_000,
    fullyParallel: false,
    workers: 1,
    reporter: [['list']],
    use: {
        baseURL: process.env.E2E_BASE_URL ?? 'http://mimi.test',
        // Dùng Chrome cài sẵn trên máy (không tải thêm trình duyệt của Playwright). CI/máy khác: bỏ dòng này rồi `npx playwright install chromium`.
        channel: 'chrome',
        locale: 'vi-VN',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'dien-thoai-390', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
        { name: 'laptop-1440', use: { viewport: { width: 1440, height: 900 } } },
    ],
});
