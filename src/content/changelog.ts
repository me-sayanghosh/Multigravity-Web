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
    version: '0.1.6',
    highlights: 'A welcome screen that moves, and a simpler sign-in.',
    added: [],
    changed: [
      'The logo, title and sign-in card fade in one after another, and the wave behind them ripples where your pointer comes near',
      'Continue with Google opens your browser by itself and shows a spinner while it waits',
      'Copy sign-in link is one quiet row: one click copies the link for another browser, and Esc cancels',
      'With Reduce motion on in macOS Accessibility settings, the welcome screen stays still',
    ],
    fixed: [
      'The Add Google account dialog no longer opens over the welcome card on first sign-in',
      'The stray glow around the sign-in button is gone',
      'The welcome screen is far lighter on computers without a graphics card',
    ],
  },
  {
    version: '0.1.5',
    highlights: 'The new elephant logo, everywhere.',
    added: [],
    changed: [
      'The new logo replaces the old mark in the app icon, the menu bar and tray, the welcome screen and the new-chat greeting',
    ],
    fixed: [],
  },
  {
    version: '0.1.4',
    highlights:
      'One-button sign-in, and no phone companion. (0.1.3 was never published; this carries it.)',
    added: [],
    changed: [
      'Sign-in is one Continue with Google button plus Copy sign-in link',
      'The Antigravity CLI installs itself in the background, so the install panel is gone',
      'The welcome backdrop is an animated, continuous wave',
      'The phone companion is removed, with phone pairing and the Remote control tab',
    ],
    fixed: ['The Windows and Linux install tests, which stopped an earlier release build'],
  },
  {
    version: '0.1.2',
    highlights: 'The first start needs no terminal any more, above all on Windows.',
    added: ['Install the Antigravity CLI with one click, on the welcome screen or in Settings'],
    changed: ['One install command for Windows that works in Command Prompt and PowerShell'],
    fixed: [
      'Troubleshooting no longer opens by itself or while you sign in',
      'The Windows program shows its icon and name',
      'Linux: runs on Ubuntu 22.04 and later; earlier versions only started on the newest one',
    ],
  },
  {
    version: '0.1.1',
    highlights: 'Better on Windows, and updates from inside the app on every system.',
    added: ['Signed one-click updates on Windows and Linux too'],
    changed: ['Cleaner surfaces without borders'],
    fixed: [
      'Windows: window icon, closing from the taskbar, smoother drawing and the sign-in dialog',
    ],
  },
  {
    version: '0.1.0',
    highlights:
      'The first public release: your accounts side by side, isolated worktrees, and diff review.',
    added: [
      'Parallel accounts, each in its own isolated profile',
      'A chat can continue on another of your accounts when one is out of quota; you can turn this off',
      'Git worktree per task, with side-by-side diff review and a code editor',
      'Approvals for risky commands, and permission modes per task',
      'Task queues, automations, and Markdown and JSON exports with secrets redacted',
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
