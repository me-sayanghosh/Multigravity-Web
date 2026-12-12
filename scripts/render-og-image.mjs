// Renders assets-src/og/og-image.html to public/og-image.png (1200×630), the
// image shown when a link to the site is shared. Uses Playwright from the
// desktop repo and the locally installed Google Chrome.
//
//   MG_DESKTOP_REPO=../Multigravity npm run og:render
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const desktopRepo = path.resolve(root, process.env.MG_DESKTOP_REPO ?? '../Multigravity');
const require = createRequire(path.join(desktopRepo, 'package.json'));
const { chromium } = require('playwright');

const source = pathToFileURL(path.join(root, 'assets-src/og/og-image.html')).href;
const output = path.join(root, 'public/og-image.png');

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(source);
  await page.evaluate(() => globalThis.document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  // Full colour: palette quantisation bands the soft shadow.
  await sharp(png).png({ compressionLevel: 9, effort: 10 }).toFile(output);
  console.log(`wrote ${path.relative(root, output)}`);
} finally {
  await browser.close();
}
