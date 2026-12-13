// Re-creates the screenshots in README.md (docs/images/).
//   npm run build && npx vite preview --port 4173      # in another terminal
//   npm run readme:screenshots
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.env.BASE ?? 'http://localhost:4173';
const mac = {
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  platform: 'MacIntel',
};

const shots = [
  { file: 'home.png', path: '/', width: 1440, height: 900 },
  { file: 'download.png', path: '/download#mac', width: 1440, height: 900 },
  { file: 'mobile.png', path: '/', width: 390, height: 844 },
];

const browser = await chromium.launch({
  channel: process.env.E2E_BROWSER === 'bundled' ? undefined : 'chrome',
});
for (const { file, path: route, width, height } of shots) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.addInitScript(({ userAgent, platform }) => {
    Object.defineProperty(globalThis.navigator, 'userAgent', { get: () => userAgent });
    Object.defineProperty(globalThis.navigator, 'platform', { get: () => platform });
    Object.defineProperty(globalThis.navigator, 'userAgentData', { get: () => undefined });
  }, mac);
  await page.goto(`${base}${route}`);
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.waitForTimeout(600);
  const out = path.join(root, 'docs/images', file);
  await page.screenshot({ path: out });
  console.log('wrote', path.relative(root, out));
  await context.close();
}
await browser.close();
