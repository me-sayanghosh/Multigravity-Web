import { expect, test } from '@playwright/test';

const widths = [360, 768, 1024, 1440, 1920];
const paths = [
  '/',
  '/download#mac',
  '/download#linux',
  '/product',
  '/use-cases',
  '/use-cases/team-lead',
  '/releases',
  '/security',
  '/privacy',
  '/no-such-page',
];

for (const width of widths) {
  test.describe(`${width}px wide`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const path of paths) {
      test(`${path} fits the screen`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 500) {
            scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 20));
          }
          scrollTo(0, 0);
        });

        const problems = await page.evaluate((viewport) => {
          const found: string[] = [];
          const describe = (el: Element) =>
            `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') ?? '').split(' ')[0]} "${(el.textContent ?? '').trim().slice(0, 30)}"`;

          if (document.documentElement.scrollWidth > viewport) {
            found.push(
              `page scrolls sideways by ${document.documentElement.scrollWidth - viewport}px`,
            );
          }

          // Anything sticking out past the right edge, unless an ancestor scrolls or clips it.
          const clipped = (el: Element) => {
            for (let p = el.parentElement; p; p = p.parentElement) {
              const o = getComputedStyle(p).overflowX;
              if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true;
            }
            return false;
          };
          for (const el of document.querySelectorAll('main *, header *, footer *')) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            const style = getComputedStyle(el);
            if (style.position === 'fixed' || style.visibility === 'hidden') continue;
            if (r.right > viewport + 1 && !clipped(el))
              found.push(`sticks out ${Math.round(r.right - viewport)}px: ${describe(el)}`);
          }

          // Touch layouts: controls need a 24×24 target (WCAG 2.2, 2.5.8) unless they are inline text links.
          if (viewport <= 1024) {
            for (const el of document.querySelectorAll(
              'button, [role="tab"], summary, input, select',
            )) {
              const r = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              if (r.width === 0 || style.visibility === 'hidden') continue;
              if (r.width < 24 || r.height < 24)
                found.push(
                  `target ${Math.round(r.width)}×${Math.round(r.height)}: ${describe(el)}`,
                );
            }
          }
          return [...new Set(found)].slice(0, 12);
        }, width);

        expect(problems, problems.join('\n')).toEqual([]);
      });
    }
  });
}

test('with reduced motion, hero content is there at once (no delayed fade-in)', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  const cta = page
    .getByRole('main')
    .getByRole('button', { name: /^Download/ })
    .first();
  const opacity = await cta.evaluate((el) => {
    let lowest = 1;
    for (let p: Element | null = el; p; p = p.parentElement) {
      lowest = Math.min(lowest, Number(getComputedStyle(p).opacity));
    }
    return lowest;
  });
  expect(opacity).toBe(1);
});
