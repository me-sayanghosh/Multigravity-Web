/**
 * Feature copy for the home and product pages. Facts come from the desktop
 * app's README, USER_GUIDE and SECURITY docs.
 */
export type Feature = {
  id: string;
  /** Small label above the title. */
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  /** Key of the screenshot or illustration (assets are added in Phase 7). */
  media: string;
};

export const features: Feature[] = [
  {
    id: 'parallel-accounts',
    eyebrow: 'Parallel accounts',
    title: 'Every account you own, running side by side',
    description:
      'Sign in with each of your Google accounts once. MultiGravity gives each one its own isolated profile, so their agents run at the same time without ever sharing a token.',
    points: [
      'One sidebar for every account, project folder and conversation',
      'Several conversations per account can run in parallel',
      'Live status on each account: running, needs approval, done',
    ],
    media: 'workspace',
  },
  {
    id: 'worktrees',
    eyebrow: 'Safe by default',
    title: 'Each task gets its own git worktree',
    description:
      'Editable folders are checked out on a separate branch for every task. Parallel agents never overwrite each other, and your own checkout stays untouched until you approve.',
    points: [
      'Side-by-side or inline diff review with a built-in editor',
      'Approve and apply, request changes, or reject',
      'Read-only folders that agents cannot modify',
    ],
    media: 'diff-review',
  },
  {
    id: 'queues',
    eyebrow: 'Flow',
    title: 'Queue the next prompt. Save whole workspaces.',
    description:
      'Line up follow-up prompts per account and let them run in order. Save a multi-account layout of folders, models and effort, then reopen it in one click.',
    points: [
      'Per-account task queues you can reorder',
      'Workspace presets for your usual setups',
      'Hourly, daily or weekly automations while the app is open',
    ],
    media: 'queues',
  },
  {
    id: 'mobile',
    eyebrow: 'Mobile companion · Coming soon',
    title: 'Follow and approve from your phone',
    description:
      'Pair your phone with a QR code and watch live output, approve commands and review diffs from anywhere. Everything is end-to-end encrypted; the relay only ever sees ciphertext.',
    points: [
      'Installable web app, no app store needed',
      'Passkey or PIN lock on the device',
      'Push notifications that open the exact task',
    ],
    media: 'mobile',
  },
];

/** Security highlights for the dark band on the home page. */
export const securityHighlights: { title: string; description: string }[] = [
  {
    title: 'No shared credentials',
    description:
      'MultiGravity never reads, copies or stores your passwords or OAuth tokens. Each account signs in through its own isolated profile.',
  },
  {
    title: 'End-to-end encrypted remote',
    description:
      'X25519 key exchange and AES-256-GCM between desktop and phone. The relay is blind and keeps nothing.',
  },
  {
    title: 'Outbound only',
    description:
      'The desktop app opens no public ports. Remote access connects outward, or over your private Tailscale network.',
  },
  {
    title: 'Local first',
    description: 'Code, chats, diffs and usage stay on your machine. No background analytics.',
  },
];

/** Keyboard shortcuts strip (from the desktop USER_GUIDE). Keys in Mac notation, space-separated; "or" separates alternatives. */
export const shortcuts: { keys: string; action: string }[] = [
  { keys: '⌘ N', action: 'New conversation' },
  { keys: '⌘ ⇧ O', action: 'Overview of all accounts' },
  { keys: '⌘ D', action: 'Review the diff' },
  { keys: 'Y or N', action: 'Approve or deny' },
  { keys: '⌘ ,', action: 'Accounts and settings' },
  { keys: '⌘ /', action: 'All shortcuts' },
];
