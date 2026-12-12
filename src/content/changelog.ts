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
    version: '1.1.0',
    highlights:
      'A redesigned composer with attachments, model and effort controls, and permission modes.',
    added: [
      'Screenshot thumbnails, file and folder chips above the composer, with drag and drop and paste',
      'Long pasted text becomes a snippet attachment automatically',
      'A + menu for attachments, @ file mentions, / actions and the task queue',
      'Model and thinking-effort picker with a usage breakdown',
      'Per-task permission modes: Request Review, Default, Auto and Turbo',
      'Voice dictation in the composer',
    ],
    changed: ['New circular send button and refreshed composer styling'],
    fixed: [],
  },
  {
    version: '1.0.0',
    highlights:
      'The first release: parallel accounts, isolated worktrees, diff review and an encrypted mobile companion.',
    added: [
      'Parallel accounts, each in its own isolated profile',
      'Git worktree per task, with an offline side-by-side diff review and code editor',
      'Command approvals for risky actions',
      'Per-account task queues and saved workspace presets',
      'Token usage metering and automatic compaction of long chats',
      'Markdown and JSON exports with secrets redacted',
      'End-to-end encrypted mobile companion with QR pairing, passkey or PIN lock, and push notifications',
      'Optional direct connection over Tailscale or a private network',
      'Installers for macOS (.dmg), Windows (.exe) and Linux (AppImage and .deb)',
    ],
    changed: [],
    fixed: [],
  },
];

export function changelogFor(version: string): ChangelogEntry | undefined {
  return changelog.find((entry) => entry.version === version);
}
