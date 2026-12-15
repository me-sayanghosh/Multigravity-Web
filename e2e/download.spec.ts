import { expect, test } from '@playwright/test';
import { platforms, spoofPlatform } from './platform';

test.describe('download page', () => {
  test('opens on the detected OS and marks the recommended build', async ({ page }) => {
    await spoofPlatform(page, platforms.windows);
    await page.goto('/download');
    await expect(page.getByRole('tab', { name: 'Windows', selected: true })).toBeVisible();
    await expect(page.getByRole('tabpanel')).toContainText(
      /(recommended|most likely) for your device/i,
    );
  });

  test('the hash picks the tab, and clicking a tab updates the hash', async ({ page }) => {
    await spoofPlatform(page, platforms.windows);
    await page.goto('/download#linux');
    await expect(page.getByRole('tab', { name: 'Linux', selected: true })).toBeVisible();
    await expect(page.getByRole('tabpanel')).toContainText('Archive (.tar.gz)');

    await page.getByRole('tab', { name: 'macOS' }).click();
    await expect(page).toHaveURL(/#mac$/);
    await expect(page.getByRole('tabpanel')).toContainText('Apple Silicon');
  });

  test('switching tabs replaces history, so Back leaves the page instead of replaying tabs', async ({
    page,
  }) => {
    await page.goto('/');
    await page.goto('/download#mac');
    await page.getByRole('tab', { name: 'Windows' }).click();
    await page.getByRole('tab', { name: 'Linux' }).click();
    await expect(page).toHaveURL(/#linux$/);
    await page.goBack();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test('keyboard: arrows move between tabs', async ({ page }) => {
    await page.goto('/download#mac');
    await page.getByRole('tab', { name: 'macOS' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Windows', selected: true })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Linux', selected: true })).toBeFocused();
  });

  test('every build links to a file with the right extension', async ({ page }) => {
    const expected = {
      mac: [/-macos-arm64\.dmg$/],
      windows: [/-windows-x64\.exe$/],
      linux: [/-linux-x64\.tar\.gz$/],
    } as const;
    for (const [os, patterns] of Object.entries(expected)) {
      await page.goto(`/download#${os}`);
      await expect(page.getByRole('tabpanel')).toBeVisible();
      const hrefs = await page
        .getByRole('tabpanel')
        .locator('a[href*="/releases/download/"]')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
      expect(hrefs, os).toHaveLength(patterns.length);
      for (const pattern of patterns)
        expect(
          hrefs.some((h) => pattern.test(h)),
          `${os} ${pattern}`,
        ).toBe(true);
    }
  });

  test('checksum disclosure opens and shows the command to verify a download', async ({ page }) => {
    await page.goto('/download#mac');
    const first = page.getByRole('tabpanel').locator('details').first();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await expect(first).toContainText('shasum -a 256');
    await expect(first).toContainText('.dmg');
  });

  test('downloads come from the release on GitHub, with a checksum to copy', async ({ page }) => {
    await page.goto('/download#mac');
    const panel = page.getByRole('tabpanel');
    await expect(panel.getByRole('link', { name: /^Download for Apple Silicon/ })).toHaveAttribute(
      'href',
      /multigravity-releases\/releases\/download\/v[\d.]+\/MultiGravity-macos-arm64\.dmg$/,
    );
    await panel.locator('details').first().locator('summary').click();
    await expect(panel.locator('details').first()).toContainText(/[a-f0-9]{64}/);
  });

  test('the terminal command copies to the clipboard', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only here');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/download#linux');
    const copy = page
      .getByRole('tabpanel')
      .getByRole('button', { name: /^Cop(y|ied)/ })
      .first();
    await copy.click();
    await expect(copy).toContainText('Copied');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.length).toBeGreaterThan(10);
    expect(text).not.toMatch(/^\$/);
  });
});
