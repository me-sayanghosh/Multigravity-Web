import { expect, test } from '@playwright/test';
import { platforms, spoofPlatform } from './platform';

const desktops = [
  { os: 'mac', label: 'Download for macOS', command: 'install.sh' },
  { os: 'windows', label: 'Download for Windows', command: 'install.ps1' },
  { os: 'linux', label: 'Download for Linux', command: 'install.sh' },
] as const;

for (const { os, label, command } of desktops) {
  test(`visitor on ${os}: hero offers “${label}”, then the plans and the install pop-up`, async ({
    page,
  }) => {
    await spoofPlatform(page, platforms[os]);
    await page.goto('/');
    await page.getByRole('main').getByRole('button', { name: label }).first().click();
    await expect(page).toHaveURL(/\/#download$/);
    await expect(page.getByRole('heading', { name: /free for 48 hours/i })).toBeInViewport();

    await page.getByRole('button', { name: 'Download free' }).click();
    await expect(page.getByRole('dialog')).toContainText(command);
  });
}

test('visitor on a phone is not offered a desktop installer in the hero or nav', async ({
  page,
}) => {
  await spoofPlatform(page, platforms.iphone);
  await page.goto('/');
  // The personalised buttons (hero, nav) fall back to a plain "Download".
  await expect(
    page.getByRole('main').getByRole('button', { name: 'Download', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /^Download for/ })).toHaveCount(0);
});
