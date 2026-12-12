import type { ScreenshotKey } from '@/assets/screenshots';

/** Steps of the intro tour, each a real screenshot of the app. */
export const tour: { shot: ScreenshotKey; title: string; caption: string }[] = [
  {
    shot: 'overview',
    title: 'Overview',
    caption: 'Every account at a glance: what is running, what is queued, what needs you.',
  },
  {
    shot: 'workspace',
    title: 'Approvals',
    caption: 'Agents ask before running commands. Approve, reject or edit them first.',
  },
  {
    shot: 'diff-review',
    title: 'Diff review',
    caption: 'Each task works on its own worktree branch. Nothing lands until you approve.',
  },
  {
    shot: 'queues',
    title: 'Queues',
    caption: 'Line up the next prompts and let each account work through them in order.',
  },
];

/** How long each tour step stays on screen. */
export const STEP_MS = 5_000;
