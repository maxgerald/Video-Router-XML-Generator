import { test, expect } from '@playwright/test';

/**
 * T2.12 — New user: load example → valid XML download (under 60s wall clock).
 * Automated smoke; also supports optional README screenshot (T2.13).
 */
test.describe('T2.12 onboarding smoke', () => {
  test('load 8×8 example and download XML within 60s', async ({ page }) => {
    test.setTimeout(90_000);

    const started = Date.now();
    await page.goto('/');

    const gotIt = page.getByRole('button', { name: 'Got it' });
    if (await gotIt.isVisible().catch(() => false)) {
      await gotIt.click();
    }

    await page.getByLabel('Load example data').click();
    await page.getByRole('option', { name: /Studio 8/ }).click();

    const xmlBtn = page.locator('#download-videohub-xml');
    await expect(xmlBtn).toBeEnabled({ timeout: 60_000 });

    const downloadPromise = page.waitForEvent('download', { timeout: 45_000 });
    await xmlBtn.click();
    const download = await downloadPromise;
    const suggested = download.suggestedFilename();
    expect(suggested.toLowerCase()).toMatch(/\.xml$/);

    const path = await download.path();
    expect(path).toBeTruthy();

    const elapsed = Date.now() - started;
    expect(elapsed).toBeLessThan(60_000);
  });
});
