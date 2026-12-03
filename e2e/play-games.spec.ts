import { expect, type Page, test } from '@playwright/test';

/**
 * P1.09: mỗi trò chơi trọn một bài (8 từ demo) ở 390px và 1440px, kết quả được máy chủ nhận và nộp xong;
 * và tải bài dưới 60 giây trên 4G giả lập. Dữ liệu: `/dev/play?games=<mã trò>` (chỉ local) dựng bài demo từ từ đã seed.
 * Đáp án không nằm trong gói gửi máy bé nên test dò từng ô cho tới khi trò báo xong (đúng như một bé thử lại).
 */

const GAMES = ['N1', 'N2', 'M1', 'M6', 'L1'] as const;
type Game = (typeof GAMES)[number];

const nextButton = (page: Page) => page.getByRole('button', { name: /^(Tiếp|Xong)$/ });
const finishedHeading = (page: Page) => page.getByRole('heading', { name: 'Hoàn thành!' });

async function openGame(page: Page, game: Game) {
    await page.goto(`/dev/play?games=${game}`);
    const start = page.getByRole('button', { name: 'Bắt đầu chơi' });
    await expect(start).toBeEnabled({ timeout: 30_000 });
    await start.click();
}

/** Không có thanh cuộn ngang ở khung hiện tại (màn chơi không được tràn). */
async function expectNoHorizontalOverflow(page: Page) {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'màn chơi không tràn ngang').toBeLessThanOrEqual(0);
}

/** Chạm lần lượt từng ô cho tới khi hiện nút Tiếp/Xong (N1, L1: thử lại không giới hạn). */
async function solveByTrying(page: Page, tiles: ReturnType<Page['locator']>) {
    const count = await tiles.count();
    for (let i = 0; i < count; i++) {
        if (await nextButton(page).isVisible()) return;
        await tiles.nth(i).click();
    }
    await expect(nextButton(page)).toBeVisible();
}

async function playQuestion(page: Page, game: Game) {
    switch (game) {
        case 'N1':
        case 'L1':
            await page.getByTestId(game === 'N1' ? 'n1-word' : 'l1-word').waitFor();
            await solveByTrying(page, page.locator('section [data-slot="mimi-tile"]'));
            break;
        case 'M6': {
            await page.getByTestId('m6-word').waitFor();
            // Tối đa hai lần chạm sai là xong câu (lần 2 hiện đáp án), nên luôn có nút Tiếp/Xong sau ≤ 3 lần chạm.
            for (const name of [/Đúng/, /^Sai/, /Đúng/]) {
                if (await nextButton(page).isVisible()) break;
                await page.getByRole('button', { name }).click();
            }
            await expect(nextButton(page)).toBeVisible();
            break;
        }
        case 'M1': {
            const words = page.locator('[data-testid^="m1-word-"]');
            await words.first().waitFor();
            const wordCount = await words.count();
            const images = page.locator('[data-testid^="m1-image-"]');
            for (let w = 0; w < wordCount; w++) {
                await words.nth(w).click();
                for (let i = 0; i < wordCount && !(await words.nth(w).isDisabled()); i++) {
                    await images.nth(i).click();
                }
                await expect(words.nth(w)).toBeDisabled();
            }
            await expect(nextButton(page)).toBeVisible();
            break;
        }
        case 'N2':
            await page.getByTestId('n2-card').click();
            await expect(page.getByTestId('n2-card')).toHaveAttribute('data-flipped', 'true');
            break;
    }
}

for (const game of GAMES) {
    test(`${game}: chơi trọn một bài, kết quả được máy chủ nhận`, async ({ page }) => {
        const saved: { status: number; body: { finished?: boolean; score?: number; total?: number } }[] = [];
        page.on('response', async (response) => {
            if (response.request().method() === 'PUT' && response.url().includes('/attempts/')) {
                saved.push({ status: response.status(), body: await response.json().catch(() => ({})) });
            }
        });

        await openGame(page, game);

        for (let q = 0; q < 8 && !(await finishedHeading(page).isVisible()); q++) {
            await playQuestion(page, game);
            await expectNoHorizontalOverflow(page);
            // Mimi, nút và ô đáp án đều trong màn hình, nút chạm được.
            if (game === 'N2') await page.getByRole('button', { name: /^(Thẻ tiếp|Xong)$/ }).click();
            else await nextButton(page).click();
        }

        await expect(finishedHeading(page)).toBeVisible();
        await expectNoHorizontalOverflow(page);
        await expect.poll(() => saved.some((s) => s.body.finished === true), { timeout: 15_000 }).toBe(true);
        expect(saved.every((s) => s.status === 200)).toBe(true);
        const last = saved[saved.length - 1].body;
        // N2 không chấm điểm: điểm 0 trên tổng 0; các trò khác đủ 8 câu (M1 tính theo từng cặp).
        expect(last.total).toBe(game === 'N2' ? 0 : 8);
    });
}

test('tải bài dưới 60 giây trên 4G giả lập (Slow 4G, CPU chậm 4 lần) và vào được câu đầu của từng trò', async ({ page, context }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150, // ms
        downloadThroughput: (1.6 * 1024 * 1024) / 8, // 1,6 Mbps (Slow 4G của Lighthouse)
        uploadThroughput: (750 * 1024) / 8,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    for (const game of GAMES) {
        const started = Date.now();
        await openGame(page, game);
        const marker = { N1: 'n1-word', N2: 'n2-card', M1: 'm1-word-', M6: 'm6-word', L1: 'l1-word' }[game];
        await page.locator(marker.endsWith('-') ? `[data-testid^="${marker}"]` : `[data-testid="${marker}"]`).first().waitFor({ timeout: 60_000 });
        const seconds = (Date.now() - started) / 1000;
        console.log(`  ${game}: vào được câu đầu sau ${seconds.toFixed(1)} giây`);
        expect(seconds).toBeLessThan(60);
    }
});
