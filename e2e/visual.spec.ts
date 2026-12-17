import { expect, test, type Page } from '@playwright/test';
import { platforms, spoofPlatform } from './platform';

/**
 * Full-page screenshots of the key pages on each project's viewport.
 * Baselines live in e2e/visual.spec.ts-snapshots/ and are per OS (fonts
 * rasterise differently), so regenerate them where they will be compared:
 *   npx playwright test visual --update-snapshots
 */
const pages = [
  { name: 'home', path: '/' },
  { name: 'download-mac', path: '/download#mac' },
  { name: 'download-linux', path: '/download#linux' },
  { name: 'product', path: '/product' },
  { name: 'use-cases', path: '/use-cases' },
  { name: 'releases', path: '/releases' },
  { name: 'security', path: '/security' },
  { name: 'not-found', path: '/no-such-page' },
];

/** Scrolls through the page so reveal-on-scroll content is in its final state. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight / 2);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    scrollTo(0, 0);
    await document.fonts.ready;
  });
  // Lazy images start loading as they scroll into view; wait until all are decoded.
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  );
  await page.waitForTimeout(250);
}

for (const { name, path } of pages) {
  test(`visual: ${name}`, async ({ page }) => {
    await spoofPlatform(page, platforms.mac);
    // Without its file the film stays on the poster, the same in every run.
    await page.route('**/*.mp4', (route) => route.abort());
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      animations: 'disabled',
      mask: [page.locator('canvas')],
      maxDiffPixelRatio: 0.01,
    });
  });
}
