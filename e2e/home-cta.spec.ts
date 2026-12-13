import { expect, test } from '@playwright/test';
import { platforms, spoofPlatform } from './platform';

const desktops = [
  { os: 'mac', label: 'Download for macOS', tab: 'macOS' },
  { os: 'windows', label: 'Download for Windows', tab: 'Windows' },
  { os: 'linux', label: 'Download for Linux', tab: 'Linux' },
] as const;

for (const { os, label, tab } of desktops) {
  test(`visitor on ${os}: hero offers “${label}” and lands on that tab`, async ({ page }) => {
    await spoofPlatform(page, platforms[os]);
    await page.goto('/');
    const cta = page.getByRole('main').getByRole('link', { name: label }).first();
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', `/download#${os}`);
    await cta.click();
    await expect(page).toHaveURL(new RegExp(`/download#${os}$`));
    await expect(page.getByRole('tab', { name: tab, selected: true })).toBeVisible();
  });
}

test('visitor on a phone is not offered a desktop installer in the hero or nav', async ({
  page,
}) => {
  await spoofPlatform(page, platforms.iphone);
  await page.goto('/');
  // The "Which builds should I download?" section lists every OS on purpose;
  // the personalised buttons (hero, nav) fall back to a plain "Download".
  const plain = page.getByRole('link', { name: 'Download', exact: true });
  await expect(plain.first()).toHaveAttribute('href', '/download');
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Download', exact: true }).first(),
  ).toBeVisible();
});
