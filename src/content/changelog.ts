/**
 * Changelog, condensed from the desktop app's CHANGELOG.md into plain
 * language for the releases page. Versions must match config/releases.ts.
 */
export type ChangelogEntry = {
  version: string;
  highlights: string;
  added: string[];
  changed: string[];
  fixed: string[];
};

export const changelog: ChangelogEntry[] = [
  {
    version: '0.1.0',
    highlights:
      'The first public release: your accounts side by side, isolated worktrees, diff review and an encrypted mobile companion.',
    added: [
      'Parallel accounts, each in its own isolated profile',
      'A chat can continue on another of your accounts when one is out of quota; you can turn this off',
      'Git worktree per task, with side-by-side diff review and a code editor',
      'Approvals for risky commands, and permission modes per task',
      'Task queues, automations, and Markdown and JSON exports with secrets redacted',
      'End-to-end encrypted mobile companion with QR pairing',
      'On the Mac: menu bar menu, a quick prompt over any app, notifications and one-click signed updates',
      'One-command install on macOS, Linux and Windows',
    ],
    changed: [],
    fixed: [],
  },
];

export function changelogFor(version: string): ChangelogEntry | undefined {
  return changelog.find((entry) => entry.version === version);
}
