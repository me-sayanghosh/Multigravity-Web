import { expect, test } from '@playwright/test';
import { securityHeaders } from '../src/config/securityHeaders';

const paths = [
  '/',
  '/download#linux',
  '/product',
  '/use-cases',
  '/use-cases/team-lead',
  '/releases',
  '/security',
  '/privacy',
  '/terms',
  '/no-such-page',
];

test('the site sends its security headers', async ({ request }) => {
  const response = await request.get('/');
  for (const [name, value] of Object.entries(securityHeaders)) {
    expect(response.headers()[name.toLowerCase()], name).toBe(value);
  }
});

test('every page works under the Content-Security-Policy, with no violations', async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      void (window as unknown as { reportViolation: (t: string) => void }).reportViolation(
        `${event.violatedDirective} blocked ${event.blockedURI || 'inline'}`,
      );
    });
  });
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  // Control: the detector must see an injected inline script, or a pass means nothing.
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
  });
  await expect.poll(() => violations.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => 'injected' in window)).toBe(false);
  violations.length = 0;
  consoleErrors.length = 0;

  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    });
  }

  // Exercise interactive pieces that load or set things lazily.
  await page.goto('/download#linux');
  await page.getByRole('tabpanel').getByRole('button', { name: /^Cop/ }).first().click();
  await page.getByRole('tabpanel').locator('summary').first().click();

  expect(violations, violations.join('\n')).toEqual([]);
  expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
});
