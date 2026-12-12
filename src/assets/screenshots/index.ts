/**
 * App screenshots, captured from the desktop app's mock mode (sample repo,
 * no real accounts) by scripts/capture-screenshots.mjs and converted by
 * scripts/optimize-screenshots.mjs. Each is 1440×900 at full size.
 */
import diffReview1440Avif from './diff-review-1440.avif';
import diffReview1440Webp from './diff-review-1440.webp';
import diffReview960Avif from './diff-review-960.avif';
import diffReview960Webp from './diff-review-960.webp';
import overview1440Avif from './overview-1440.avif';
import overview1440Webp from './overview-1440.webp';
import overview960Avif from './overview-960.avif';
import overview960Webp from './overview-960.webp';
import queues1440Avif from './queues-1440.avif';
import queues1440Webp from './queues-1440.webp';
import queues960Avif from './queues-960.avif';
import queues960Webp from './queues-960.webp';
import shortcuts1440Avif from './shortcuts-1440.avif';
import shortcuts1440Webp from './shortcuts-1440.webp';
import shortcuts960Avif from './shortcuts-960.avif';
import shortcuts960Webp from './shortcuts-960.webp';
import workspace1440Avif from './workspace-1440.avif';
import workspace1440Webp from './workspace-1440.webp';
import workspace960Avif from './workspace-960.avif';
import workspace960Webp from './workspace-960.webp';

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

const srcset = (small: string, large: string) => `${small} 960w, ${large} 1440w`;

function screenshot(
  alt: string,
  [smallAvif, largeAvif]: [string, string],
  [smallWebp, largeWebp]: [string, string],
): Screenshot {
  return {
    avif: srcset(smallAvif, largeAvif),
    webp: srcset(smallWebp, largeWebp),
    src: largeWebp,
    width: 1440,
    height: 900,
    alt,
  };
}

export const screenshots = {
  overview: screenshot(
    'MultiGravity overview: three accounts side by side, one waiting for approval with three queued tasks',
    [overview960Avif, overview1440Avif],
    [overview960Webp, overview1440Webp],
  ),
  workspace: screenshot(
    'A task asking for approval before running a command, with the sidebar listing every account',
    [workspace960Avif, workspace1440Avif],
    [workspace960Webp, workspace1440Webp],
  ),
  'diff-review': screenshot(
    'Diff review of a change on its own worktree branch, with Reject, Request Changes and Approve & Apply',
    [diffReview960Avif, diffReview1440Avif],
    [diffReview960Webp, diffReview1440Webp],
  ),
  queues: screenshot(
    'A task queue with three follow-up prompts waiting behind the running task',
    [queues960Avif, queues1440Avif],
    [queues960Webp, queues1440Webp],
  ),
  shortcuts: screenshot(
    'The keyboard shortcuts sheet',
    [shortcuts960Avif, shortcuts1440Avif],
    [shortcuts960Webp, shortcuts1440Webp],
  ),
} satisfies Record<string, Screenshot>;

export type ScreenshotKey = keyof typeof screenshots;

export function isScreenshotKey(key: string): key is ScreenshotKey {
  return key in screenshots;
}
