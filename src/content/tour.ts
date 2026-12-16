/**
 * Chapters of the product film on the home page. `at` is where each starts, in
 * seconds; it must follow the film (scripts/film), so check it after a new render.
 */
export const tour: { at: number; title: string; caption: string }[] = [
  {
    at: 0,
    title: 'One window',
    caption: 'Every project and chat in one place, with a dot on each agent that is working.',
  },
  {
    at: 4.9,
    title: 'Own branch',
    caption: 'Each task runs in its own git worktree, so your working copy stays as you left it.',
  },
  {
    at: 13,
    title: 'Failover',
    caption: 'When an account runs out of quota, the next one carries on in the same chat.',
  },
  {
    at: 16,
    title: 'Approvals',
    caption: 'Agents ask before they run a risky command. Approve it or deny it.',
  },
  {
    at: 23.4,
    title: 'Diff review',
    caption: 'Read the changes line by line, then apply them to your project in one click.',
  },
];

/** Length of the film, in seconds. */
export const TOUR_LENGTH = 36.25;

/** Index of the chapter playing at `time`. */
export function chapterAt(time: number): number {
  return Math.max(
    0,
    tour.findLastIndex((chapter) => time >= chapter.at),
  );
}
