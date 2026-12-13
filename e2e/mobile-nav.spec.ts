import { expect, test } from '@playwright/test';

// Phone-only behaviour: the other projects would just repeat it.
test.beforeEach((_fixtures, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'runs in the mobile project');
});

test.describe('mobile navigation', () => {
  test('the menu starts closed and opens from its button', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeHidden();

    await toggle.click();
    const close = page.getByRole('button', { name: 'Close menu' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    const menu = page.getByRole('navigation', { name: 'Main menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Use cases' })).toBeVisible();
  });

  test('choosing a link goes there and closes the menu', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page
      .getByRole('navigation', { name: 'Main menu' })
      .getByRole('link', { name: 'Use cases' })
      .click();
    await expect(page).toHaveURL(/\/use-cases$/);
    await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
  });

  test('Escape closes it and returns focus to the button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('the drawer’s Download button leads to the download page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('link', { name: /^Download MultiGravity/ }).click();
    await expect(page).toHaveURL(/\/download$/);
  });

  test('the page does not scroll sideways', async ({ page }) => {
    for (const path of ['/', '/download', '/product', '/releases']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('footer', () => {
  test('lists the legal and resource links, and they work', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    const links = footer.getByRole('navigation', { name: 'Footer' });
    await expect(links.getByRole('link', { name: 'Privacy' })).toBeVisible();
    await expect(links.getByRole('link', { name: 'Terms' })).toBeVisible();
    await expect(footer).toContainText('not affiliated with or endorsed by Google');

    await links.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/privacy/i);
  });
});
