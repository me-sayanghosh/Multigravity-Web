import type { Page } from '@playwright/test';

export type FakePlatform = { userAgent: string; platform: string };

/**
 * Makes the page see a different operating system. Setting the UA header is
 * not enough in Chrome: the site (rightly) trusts client hints and
 * navigator.platform first, so those are overridden before any page script runs.
 * Call before page.goto().
 */
export async function spoofPlatform(page: Page, { userAgent, platform }: FakePlatform) {
  await page.addInitScript(
    ({ userAgent, platform }) => {
      Object.defineProperty(navigator, 'userAgent', { get: () => userAgent });
      Object.defineProperty(navigator, 'platform', { get: () => platform });
      Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
    },
    { userAgent, platform },
  );
}

export const platforms = {
  mac: {
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    platform: 'MacIntel',
  },
  windows: {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    platform: 'Win32',
  },
  linux: {
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    platform: 'Linux x86_64',
  },
  iphone: {
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
  },
} satisfies Record<string, FakePlatform>;
