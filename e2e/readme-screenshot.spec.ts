import { test } from '@playwright/test';

/** T2.13 — Regenerate `docs/images/readme-app.png`. Run: `npm run test:e2e:screenshot` */
test('write README screenshot', async ({ page }) => {
  await page.goto('/');
  const gotIt = page.getByRole('button', { name: 'Got it' });
  if (await gotIt.isVisible().catch(() => false)) {
    await gotIt.click();
  }
  await page.getByLabel('Load example data').click();
  await page.getByRole('option', { name: /Studio 8/ }).click();
  await page.locator('#download-videohub-xml').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'docs/images/readme-app.png', fullPage: true });
});
