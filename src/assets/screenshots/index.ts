/**
 * App screenshots, captured from the desktop app's mock mode (sample repo,
 * no real accounts) by scripts/capture-screenshots.mjs and converted by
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
  overview: screenshot(
    'overview',
    'MultiGravity overview: three accounts side by side, one waiting for approval with three queued tasks',
  ),
  workspace: screenshot(
    'workspace',
    'A task asking for approval before running a command, with the sidebar listing every account',
  ),
  'diff-review': screenshot(
    'diff-review',
    'Diff review of a change on its own worktree branch, with Reject, Request Changes and Approve & Apply',
  ),
  queues: screenshot(
    'queues',
    'A task queue with three follow-up prompts waiting behind the running task',
  ),
  shortcuts: screenshot('shortcuts', 'The keyboard shortcuts sheet'),
} satisfies Record<string, Screenshot>;

export type ScreenshotKey = keyof typeof screenshots;

export function isScreenshotKey(key: string): key is ScreenshotKey {
  return key in screenshots;
}
