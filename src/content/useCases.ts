import type { ScreenshotKey } from '@/assets/screenshots';

export type UseCase = {
  slug: string;
  /** Short persona name, used as the card title. */
  title: string;
  /** Title for search results, without the site name. */
  seoTitle: string;
  /** Searches this page should answer. */
  keywords: string[];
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
    seoTitle: 'Antigravity Agents for Solo Developers',
    keywords: [
      'Antigravity for solo developers',
      'AI agents side projects',
      'parallel coding agents',
    ],
    summary: 'Keep several side projects moving at once, each task on its own branch.',
    intro:
      'You have more ideas than hours. Connect a folder for each project, start an agent in each, and review the results when you come back.',
    workflow: [
      {
        title: 'Connect each project folder',
        description: 'Add each folder once. It stays in the sidebar between sessions.',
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
    seoTitle: 'Parallel Antigravity Agents for Team Leads',
    keywords: ['AI agents for team leads', 'parallel code investigations', 'AI refactoring agents'],
    summary: 'Run parallel investigations and refactors, then review every change in one place.',
    intro:
      'Split a large change into tasks and run them side by side. Queues keep agents busy, and a dot in the sidebar shows which chats need your attention.',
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
    media: 'diff-review',
  },
  {
    slug: 'security-conscious',
    title: 'Security-minded engineer',
    seoTitle: 'Secure Antigravity Agents with Approval Gates',
    keywords: ['secure AI coding agents', 'AI agent approvals', 'AI agent permission modes'],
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
        description:
          'Agents work only in folders you have trusted, each task on its own git worktree.',
      },
      {
        title: 'Export with secrets redacted',
        description:
          'Save transcripts and diffs as Markdown or JSON with tokens and keys scrubbed.',
      },
    ],
    media: 'approval',
  },
];

export function findUseCase(slug: string): UseCase | undefined {
  return useCases.find((u) => u.slug === slug);
}
