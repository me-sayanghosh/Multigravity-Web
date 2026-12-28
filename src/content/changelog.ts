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
    version: '0.1.10',
    highlights:
      'A release of fixes, from an audit of the whole app: dark mode, the side panel, the editor, the chat and the agent.',
    added: [],
    changed: [
      'Turbo mode no longer turns the CLI’s permission checks off; the app approves Turbo’s requests itself, after its own safety checks',
      'More dangerous commands are asked about, such as git reset --hard, git clean -f, PowerShell’s Remove-Item and downloads piped into a shell',
    ],
    fixed: [
      'The System theme follows macOS again, and notices a change within a minute',
      'Grey text, menus, tooltips and the side panel are easier to see in dark mode; sliders, switches and code comments in light mode',
      'Buttons on a pale accent colour use dark text, and a custom theme’s text colour is used',
      'The side panel can no longer squeeze the conversation to nothing, and side questions stay with their own conversation, with formatted answers',
      'The terminal starts in the chat’s worktree and stops every process it started when a command times out',
      'Files, usage, review comments and suggestions follow the conversation you switch to',
      'Work the agent committed in its worktree now shows in Review and is applied when you approve it',
      'Saving a file keeps its line endings and final newline; very long lines no longer stall the editor',
      'Steps of a stopped turn stop spinning, and copying a reply leaves out the model’s thinking',
      'With a request waiting, Y approves and N denies; Allow and Deny answer for that request only',
      'If a chat cannot start or a message cannot be sent, what you typed and attached is put back; quitting with unsaved files or running chats asks first',
      'Stop works while a chat switches to a backup account, and queued messages are sent after a turn is stopped or fails',
      'The network allowlist can no longer be bypassed by leaving out https://',
      'A chat whose conversation the CLI had lost starts a new one instead of failing every time',
    ],
  },
  {
    version: '0.1.9',
    highlights: 'Plugins install again, and the agent’s steps are easier to follow.',
    added: [],
    changed: [
      'The files the agent reads, the commands it runs and the subagents it starts now appear where they happened, above the reply they led to',
      'Each step is one row with an icon for its kind, what it did, the file name with its folder dimmed, and a short fact such as “65 lines” or “exit 101”; click a row for the full command and its output',
      'Only the step in progress has a spinner; when the agent moves on, the steps fold into one line such as “Ran 3 commands, read 6 files and started 2 subagents”',
      'A step that failed says what was tried and shows the error',
    ],
    fixed: [
      'Installing a plugin from the Marketplace no longer fails with “Downloaded plugin failed its integrity check”: the app checks downloads against the current plugin catalog instead of an out-of-date copy, and still refuses any that do not match',
      'The Plugins screen lists every plugin in the current catalog',
    ],
  },
  {
    version: '0.1.8',
    highlights: 'A usage monitor: every account’s quota, and where your tokens go.',
    added: [
      'A Usage page in the side panel, on macOS, Windows and Linux: open the panel and choose Usage, or View Usage > Open usage monitor in the model menu',
      'The five-hour and weekly quota of every account, with what is left, when it resets, a mark for an even pace, and a warning when the pace so far would use it up before the reset',
      'This conversation’s tokens, turns, output speed, time to first token and cache hit rate',
      'Token history for today, 7 days, 30 days or all time, with a chart and the split by account, model, project and conversation',
    ],
    changed: [
      'Each turn now records its model, how long it took and how soon the reply began; speed figures start with the turns you run after updating',
    ],
    fixed: [],
  },
  {
    version: '0.1.7',
    highlights: 'Works properly on Windows: sign-in, a window that fits, and a smoother feel.',
    added: [
      'A Dock menu on the Mac with the chats waiting for you or running, the quota left on each account, New Conversation and Quick Prompt',
      'A more native Mac menu bar: Open Recent, Show Folder in Finder, Open Folder in Terminal, Back and Forward, and entries greyed out when they would do nothing',
      'Voice input on Windows, with its built-in speech recognition, and on Linux, offline (the app asks before downloading about 48 MB)',
      'A log file, app.log, in the app’s data folder, for reporting problems',
    ],
    changed: [
      'On Windows, sign-in opens Google’s page in your own browser; you then paste the code it shows into the welcome card',
      'On Windows, the app draws with DirectX and responds sooner to typing, scrolling and resizing',
    ],
    fixed: [
      'Windows: Google sign-in works; the browser no longer opens as if new, without your profile',
      'Windows: the window fits the screen, also on laptops scaled to 125% or 150%',
      'Windows: opening the app again brings it forward instead of starting a second copy at the welcome screen',
      'Windows: setting up the Antigravity CLI no longer hangs',
      'A finished chat no longer hides an account that has run out of quota',
    ],
  },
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
