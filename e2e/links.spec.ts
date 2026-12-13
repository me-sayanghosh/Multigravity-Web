import { expect, test, type Page } from '@playwright/test';

type Anchor = { href: string; text: string; target: string | null; rel: string | null };

async function anchors(page: Page): Promise<Anchor[]> {
  return page.locator('a[href]').evaluateAll((links) =>
    links.map((a) => ({
      href: (a as HTMLAnchorElement).href,
      text: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 50),
      target: a.getAttribute('target'),
      rel: a.getAttribute('rel'),
    })),
  );
}

/** A real page has an h1 and is indexable; the 404 route is neither. */
async function isRealPage(page: Page) {
  const robots = await page.locator('meta[name="robots"]').getAttribute('content');
  return !/noindex/.test(robots ?? '');
}

test('every internal link on the site resolves to a real page, and every #hash to an element', async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const queue = ['/'];
  const visited = new Set<string>();
  const sources = new Map<string, string>(); // path → first page that links to it
  const hashChecks: { from: string; href: string }[] = [];
  const external = new Map<string, Anchor>();
  const broken: string[] = [];

  while (queue.length) {
    const path = queue.shift()!;
    if (visited.has(path)) continue;
    visited.add(path);

    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    if (!(await isRealPage(page))) {
      broken.push(`${path} (linked from ${sources.get(path)}) shows the 404 page`);
      continue;
    }

    for (const link of await anchors(page)) {
      const url = new URL(link.href);
      if (url.origin !== origin) {
        if (/^https?:$/.test(url.protocol)) external.set(link.href, link);
        continue;
      }
      if (/^\/_/.test(url.pathname)) continue; // dev-only preview pages
      if (url.hash) hashChecks.push({ from: path, href: url.pathname + url.hash });
      const target = url.pathname + url.search;
      if (!visited.has(target) && !queue.includes(target)) {
        queue.push(target);
        sources.set(target, path);
      }
    }
  }

  expect(broken, broken.join('\n')).toEqual([]);

  // Hash links: the element must exist on the page the link points at.
  const seen = new Set<string>();
  for (const { from, href } of hashChecks) {
    if (seen.has(href)) continue;
    seen.add(href);
    const url = new URL(href, origin);
    const id = decodeURIComponent(url.hash.slice(1));
    await page.goto(url.pathname);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    // Tab hashes on /download (#mac, #windows, #linux) pick a tab rather than scroll to an id.
    const exists =
      (await page.locator(`[id="${id}"]`).count()) > 0 ||
      (url.pathname === '/download' && ['mac', 'windows', 'linux'].includes(id));
    if (!exists) broken.push(`${href} (linked from ${from}): no element with id "${id}"`);
  }
  expect(broken, broken.join('\n')).toEqual([]);

  // Sanity: the crawl actually covered the site.
  expect(visited.size).toBeGreaterThanOrEqual(10);

  // External links: https only, and anything opening a new tab must not hand it window.opener.
  const unsafe: string[] = [];
  for (const link of external.values()) {
    if (!link.href.startsWith('https://')) unsafe.push(`${link.href}: not https`);
    if (link.target === '_blank' && !/noopener/.test(link.rel ?? '')) {
      unsafe.push(`${link.href}: target=_blank without rel=noopener`);
    }
  }
  expect(unsafe, unsafe.join('\n')).toEqual([]);
});

test('the 404 route is a friendly, non-indexable page with a way home', async ({ page }) => {
  await page.goto('/definitely/not/here');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.getByRole('main').getByRole('link', { name: /home/i }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('an unknown use case slug shows the 404 page', async ({ page }) => {
  await page.goto('/use-cases/not-a-real-one');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('sitemap.xml lists only pages that exist', async ({ page, request, baseURL }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(urls.length).toBeGreaterThanOrEqual(9);
  for (const path of urls) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(await isRealPage(page), `${path} is in the sitemap but renders the 404`).toBe(true);
  }
  void baseURL;
});
