/**
 * App screenshots, captured from the desktop app with sample accounts and
 * projects by scripts/film/stills.mjs and converted by
 * scripts/optimize-screenshots.mjs. Each is 1440×900 at full size.
 */
// Every optimized file, keyed by path: './overview-960.avif' → its URL.
const files = import.meta.glob<string>('./*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Widths produced by scripts/optimize-screenshots.mjs, smallest first. */
export const WIDTHS = [640, 960, 1440] as const;

export type Screenshot = {
  /** srcset for the AVIF <source>. */
  avif: string;
  /** srcset for the WebP <source>. */
  webp: string;
  /** Fallback src: the large WebP. */
  src: string;
  width: number;
  height: number;
  alt: string;
};

function file(name: string, width: number, format: 'avif' | 'webp'): string {
  const url = files[`./${name}-${width}.${format}`];
  if (!url)
    throw new Error(
      `Missing screenshot ${name}-${width}.${format}; run npm run screenshots:optimize`,
    );
  return url;
}

const srcset = (name: string, format: 'avif' | 'webp') =>
  WIDTHS.map((width) => `${file(name, width, format)} ${width}w`).join(', ');

function screenshot(name: string, alt: string): Screenshot {
  return {
    avif: srcset(name, 'avif'),
    webp: srcset(name, 'webp'),
    src: file(name, 1440, 'webp'),
    width: 1440,
    height: 900,
    alt,
  };
}

export const screenshots = {
  accounts: screenshot(
    'accounts',
    'The Accounts page: Maya, Studio and Lab in priority order, with Maya out of quota and Studio next in line',
  ),
  workspace: screenshot(
    'workspace',
    'A finished task with its summary and three changed files, while agents in two other projects are still working',
  ),
  approval: screenshot(
    'approval',
    'An agent waiting for approval to run the billing tests, with Deny and Approve buttons under the command',
  ),
  'diff-review': screenshot(
    'diff-review',
    'The Review panel beside a chat: changed files, a line-by-line diff, and Approve & apply, Request changes and Reject',
  ),
  queues: screenshot(
    'queues',
    'An agent fixing a crash, with three more prompts queued above the message box',
  ),
} satisfies Record<string, Screenshot>;

export type ScreenshotKey = keyof typeof screenshots;

export function isScreenshotKey(key: string): key is ScreenshotKey {
  return key in screenshots;
}
