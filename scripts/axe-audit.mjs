// Runs axe-core (WCAG 2.0–2.2 A and AA) in Chrome over every page, including
// states a plain page load never shows: the open nav menu, the mobile drawer,
// each download tab. Serve the build first:
//   npm run build && npx vite preview --port 4173
//   npm run axe
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const desktopRepo = path.resolve(root, process.env.MG_DESKTOP_REPO ?? '../Multigravity');
const { chromium } = createRequire(path.join(desktopRepo, 'package.json'))('playwright');
const axeSource = (await import('node:fs')).readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8',
);

const base = process.env.BASE ?? 'http://localhost:4173';
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Each case: a path, a viewport and an optional step that opens some state. */
const desktop = { width: 1440, height: 900 };
const phone = { width: 375, height: 812 };
const pages = [
  '/',
  '/product',
  '/download',
  '/use-cases',
  '/use-cases/team-lead',
  '/releases',
  '/security',
  '/privacy',
  '/terms',
  '/no-such-page',
];
const cases = [
  ...pages.flatMap((p) => [
    { name: `${p} (desktop)`, path: p, viewport: desktop },
    { name: `${p} (phone)`, path: p, viewport: phone },
  ]),
  ...['mac', 'windows', 'linux'].map((os) => ({
    name: `/download#${os}`,
    path: `/download#${os}`,
    viewport: desktop,
  })),
  {
    name: '/ with Product menu open',
    path: '/',
    viewport: desktop,
    step: (page) => page.getByRole('button', { name: 'Product' }).click(),
  },
  {
    name: '/ with mobile menu open',
    path: '/',
    viewport: phone,
    step: (page) => page.getByRole('button', { name: /menu/i }).click(),
  },
  {
    name: '/download with checksum open',
    path: '/download#linux',
    viewport: desktop,
    step: (page) => page.locator('summary:visible', { hasText: 'SHA-256' }).first().click(),
  },
  {
    name: '/download after a download click',
    path: '/download#mac',
    viewport: desktop,
    step: (page) => page.locator('a[download]:visible').first().click(),
  },
];

const browser = await chromium.launch({ channel: 'chrome' });
let violations = 0;

for (const testCase of cases) {
  // axe is injected as an inline script, which the site's strict CSP rightly blocks.
  // Only this audit browser bypasses it; the site's policy is unchanged.
  const context = await browser.newContext({ viewport: testCase.viewport, bypassCSP: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}${testCase.path}`);
  await page.waitForSelector('main h1');
  await page.evaluate(() => globalThis.document.fonts.ready);
  // Reveal-on-scroll content is hidden until seen; scroll through so axe checks it.
  await page.evaluate(async () => {
    for (let y = 0; y < globalThis.document.body.scrollHeight; y += 600) {
      globalThis.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    globalThis.scrollTo(0, 0);
  });
  if (testCase.step) {
    await testCase.step(page);
    await page.waitForTimeout(400);
  }
  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate((runTags) => globalThis.axe.run({ runOnly: runTags }), tags);
  if (results.violations.length === 0) {
    console.log(`✓ ${testCase.name}`);
  } else {
    console.log(`✗ ${testCase.name}`);
    for (const violation of results.violations) {
      violations += violation.nodes.length;
      console.log(`    ${violation.id} (${violation.impact}): ${violation.help}`);
      for (const node of violation.nodes.slice(0, 3)) {
        console.log(`      ${node.target.join(' ')}\n        ${node.html.slice(0, 140)}`);
      }
    }
  }
  await context.close();
}

await browser.close();
console.log(violations ? `\n${violations} violation(s)` : '\nNo violations');
process.exit(violations ? 1 : 0);
