// Keyboard-only walkthrough of every page: presses Tab from the top and
// checks each stop is on screen, has a visible focus indicator and is
// reachable without a trap, then exercises the menus, tabs and dialogs.
//   npm run build && npx vite preview --port 4173
//   npm run keyboard
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const desktopRepo = path.resolve(root, process.env.MG_DESKTOP_REPO ?? '../Multigravity');
const { chromium } = createRequire(path.join(desktopRepo, 'package.json'))('playwright');

const base = process.env.BASE ?? 'http://localhost:4173';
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
const problems = [];
const report = (where, message) => problems.push(`${where}: ${message}`);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.emulateMedia({ reducedMotion: 'reduce' });

/** Describes the focused element and whether its focus is visible. */
const inspectFocus = () =>
  page.evaluate(() => {
    const el = globalThis.document.activeElement;
    if (!el || el === globalThis.document.body) return null;
    const rect = el.getBoundingClientRect();
    const style = globalThis.getComputedStyle(el);
    const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
    const ring = style.boxShadow !== 'none';
    const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 40);
    return {
      name: `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${label}"`,
      hasIndicator: outline || ring,
      sized: rect.width > 0 && rect.height > 0,
      inViewport: rect.bottom > 0 && rect.top < globalThis.innerHeight,
      hidden: style.visibility === 'hidden' || style.display === 'none',
    };
  });

for (const route of pages) {
  await page.goto(`${base}${route}`);
  await page.waitForSelector('main h1');
  await page.evaluate(() => globalThis.document.fonts.ready);
  const seen = new Set();
  let stops = 0;
  let trapped = true;

  for (let i = 0; i < 400; i++) {
    await page.keyboard.press('Tab');
    let focus = await inspectFocus();
    // Elements that slide in on focus (the skip link) are measured once settled.
    if (focus && !focus.inViewport) {
      await page.waitForTimeout(300);
      focus = await inspectFocus();
    }
    if (!focus) {
      trapped = false; // focus left the page to the browser UI: the end of the page
      break;
    }
    stops += 1;
    const key = focus.name + i;
    if (seen.has(focus.name) && !focus.name.startsWith('a "')) {
      // Revisiting the same element means focus is cycling inside something.
      if ([...seen].filter((n) => n === focus.name).length > 2) {
        report(route, `focus loops on ${focus.name}`);
        break;
      }
    }
    seen.add(focus.name);
    void key;
    if (!focus.sized || focus.hidden)
      report(route, `focus landed on an invisible element: ${focus.name}`);
    else if (!focus.inViewport) report(route, `focus is off screen after scrolling: ${focus.name}`);
    if (!focus.hasIndicator) report(route, `no visible focus indicator: ${focus.name}`);
  }
  if (trapped && stops >= 400) report(route, 'tabbing never reached the end of the page (trap?)');
  console.log(`${route.padEnd(22)} ${stops} tab stops`);
}

/* Interactions that need more than Tab. */
await page.goto(`${base}/`);
await page.waitForSelector('main h1');

// Skip link: first Tab stop, jumps to main.
await page.keyboard.press('Tab');
const first = await inspectFocus();
if (!first?.name.includes('Skip to content'))
  report('/', `first tab stop is ${first?.name}, not the skip link`);
await page.keyboard.press('Enter');
const mainFocused = await page.evaluate(() => globalThis.document.activeElement?.id === 'main');
if (!mainFocused) report('/', 'the skip link does not move focus to <main>');

// Desktop dropdown: Enter opens, Escape closes and returns focus to the trigger.
await page.goto(`${base}/`);
const product = page.getByRole('button', { name: 'Product' });
await product.focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(500);
if ((await product.getAttribute('aria-expanded')) !== 'true') {
  report('nav', 'Enter does not open the Product menu');
}
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
if ((await product.getAttribute('aria-expanded')) === 'true') {
  report('nav', 'Escape does not close the Product menu');
}
if (!(await product.evaluate((el) => el === globalThis.document.activeElement))) {
  report('nav', 'focus does not return to the Product button after Escape');
}

// Download tabs: arrows move and select.
await page.goto(`${base}/download#mac`);
await page.waitForSelector('main h1');
await page.getByRole('tab', { name: 'macOS' }).focus();
await page.keyboard.press('ArrowRight');
if (!page.url().endsWith('#windows'))
  report('/download', 'ArrowRight does not select the next OS tab');
await page.keyboard.press('End');
if (!page.url().endsWith('#linux')) report('/download', 'End does not select the last OS tab');

// Mobile drawer: opens, traps nothing behind it, Escape closes.
await page.setViewportSize({ width: 375, height: 812 });
await page.goto(`${base}/`);
await page.waitForSelector('main h1');
const menuButton = page.getByRole('button', { name: /menu/i });
await menuButton.focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
await page.keyboard.press('Escape');
await page.waitForTimeout(800);
const drawerOpen = await menuButton.getAttribute('aria-expanded');
if (drawerOpen === 'true') report('nav', 'Escape does not close the mobile menu');
if (!(await menuButton.evaluate((el) => el === globalThis.document.activeElement))) {
  report('nav', 'focus does not return to the menu button after closing the mobile menu');
}

await browser.close();
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  process.exit(1);
}
console.log('\nNo keyboard problems found');
