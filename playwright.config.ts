import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against the production build served by `vite preview`
 * (what visitors get), on three viewports. Chromium uses the installed Chrome;
 * set E2E_BROWSER=bundled to use Playwright's own build (as CI does).
 * WebKit and Firefox projects are added for the cross-browser run
 * (`npm run e2e:cross`).
 */
const channel = process.env.E2E_BROWSER === 'bundled' ? undefined : 'chrome';
const port = 4173;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  // Specs that only make sense once (the crawl) or on a phone (the drawer) are
  // kept off the other projects here, not skipped inside the tests.
  projects: [
    {
      name: 'desktop',
      testIgnore: '**/mobile-nav.spec.ts',
      use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'tablet',
      testIgnore: ['**/mobile-nav.spec.ts', '**/links.spec.ts', '**/responsive.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        channel,
        viewport: { width: 820, height: 1180 },
        hasTouch: true,
      },
    },
    {
      name: 'mobile',
      testIgnore: ['**/links.spec.ts', '**/responsive.spec.ts'],
      use: { ...devices['Pixel 7'], channel, viewport: { width: 390, height: 844 } },
    },
    // Cross-browser: `npm run e2e:cross`. Screenshots are Chromium-only, since each
    // engine anti-aliases text differently and would need its own baselines.
    {
      name: 'firefox',
      testIgnore: ['**/mobile-nav.spec.ts', '**/visual.spec.ts'],
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'webkit',
      testIgnore: ['**/mobile-nav.spec.ts', '**/links.spec.ts', '**/visual.spec.ts'],
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'webkit-iphone',
      testIgnore: ['**/links.spec.ts', '**/visual.spec.ts'],
      use: { ...devices['iPhone 15'] },
    },
  ],
});
