import type { IconName } from '@/components/Icon';

export type Capability = { icon: IconName; title: string; description: string };

/** Smaller features for the product page, from the desktop USER_GUIDE. */
export const capabilities: Capability[] = [
  {
    icon: 'shield',
    title: 'Four permission modes',
    description:
      'Request Review, Default, Auto or Turbo, per task: from approving every command to running freely.',
  },
  {
    icon: 'check',
    title: 'Approvals you can edit',
    description:
      'Risky commands, deletions and out-of-folder actions pause for you. Approve with Y, reject with N, or edit the command first.',
  },
  {
    icon: 'terminal',
    title: 'Model and effort picker',
    description:
      'Choose the model and thinking effort for each task, and see token usage per task and per account.',
  },
  {
    icon: 'branch',
    title: 'Built-in code editor',
    description:
      'Browse every attached folder, edit worktree files in tabs, and watch the diff update as you save.',
  },
  {
    icon: 'lock',
    title: 'Workspace trust',
    description:
      'New folders show their size and file count before you trust them, and take your own ignore rules on top of .gitignore.',
  },
  {
    icon: 'download',
    title: 'Redacted exports',
    description:
      'Save a task as Markdown or JSON, with secrets scrubbed and an optional diff summary.',
  },
];
