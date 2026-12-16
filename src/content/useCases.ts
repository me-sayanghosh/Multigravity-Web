import type { ScreenshotKey } from '@/assets/screenshots';

export type UseCase = {
  slug: string;
  /** Short persona name, used as the card title. */
  title: string;
  summary: string;
  /** Longer intro for the detail page. */
  intro: string;
  workflow: { title: string; description: string }[];
  /** Screenshot that illustrates it. */
  media: ScreenshotKey;
};

export const useCases: UseCase[] = [
  {
    slug: 'solo-developer',
    title: 'Solo developer',
    summary: 'Keep several side projects moving at once, each with its own account and branch.',
    intro:
      'You have more ideas than hours. Give each project its own account and folder, start an agent on each, and review the results when you come back.',
    workflow: [
      {
        title: 'Connect each project folder',
        description:
          'Attach a folder to the account you use for it. It stays there between sessions.',
      },
      {
        title: 'Start agents in parallel',
        description: 'Each task runs on its own worktree branch, so nothing collides.',
      },
      {
        title: 'Review and merge',
        description: 'Read the diff, apply what you like, and send the rest back with notes.',
      },
    ],
    media: 'workspace',
  },
  {
    slug: 'team-lead',
    title: 'Team lead',
    summary: 'Run parallel investigations and refactors, then review every change in one place.',
    intro:
      'Split a large change into tasks and run them side by side. Queues keep each account busy, and the overview shows what needs your attention.',
    workflow: [
      {
        title: 'Split the work',
        description: 'Create one task per area, with the right model and thinking effort for each.',
      },
      {
        title: 'Queue follow-ups',
        description: 'Line up the next prompts so agents keep working while you are in meetings.',
      },
      {
        title: 'Approve risky commands',
        description:
          'Get a desktop notification and approve or deny risky commands when you are ready.',
      },
    ],
    media: 'overview',
  },
  {
    slug: 'security-conscious',
    title: 'Security-minded engineer',
    summary: 'Agents with strict folder boundaries, approval gates and no credential sharing.',
    intro:
      'You want agents, but on your terms. MultiGravity keeps accounts isolated, folders scoped, and risky commands behind an explicit approval.',
    workflow: [
      {
        title: 'Choose the permission level',
        description: 'From "review every command" to fully automatic, per task.',
      },
      {
        title: 'Scope the workspace',
        description: 'Attach folders as editable or read-only, with your own ignore rules.',
      },
      {
        title: 'Export with secrets redacted',
        description:
          'Save transcripts and diffs as Markdown or JSON with tokens and keys scrubbed.',
      },
    ],
    media: 'diff-review',
  },
];

export function findUseCase(slug: string): UseCase | undefined {
  return useCases.find((u) => u.slug === slug);
}
