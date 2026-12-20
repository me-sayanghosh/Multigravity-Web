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
    eyebrow: 'Your accounts',
    title: 'When one account runs out, the next takes over',
    description:
      'Sign in with each of your Google accounts once and put them in order. Chats use the first one with quota left, and the next picks up the same chat when it runs out. Each account has its own isolated profile and never shares a token.',
    points: [
      'One sidebar for every project folder and conversation',
      'Several agents can work at the same time, in different projects',
      'A usage monitor: each account’s quota, reset times and token history',
    ],
    media: 'accounts',
  },
  {
    id: 'worktrees',
    eyebrow: 'Safe by default',
    title: 'Each task gets its own git worktree',
    description:
      'Git projects are checked out on a separate branch for every task. Parallel agents never overwrite each other, and your own checkout stays untouched until you approve.',
    points: [
      'Line-by-line diff review, with a built-in editor',
      'Approve and apply, request changes, or reject',
      'A trust check on every folder before an agent can touch it',
    ],
    media: 'diff-review',
  },
  {
    id: 'queues',
    eyebrow: 'Flow',
    title: 'Queue the next prompt. Keep agents busy.',
    description:
      'Type the next prompt while an agent is still working. It waits in the queue and starts by itself when the turn finishes, in the same conversation.',
    points: [
      'Line up several prompts, and remove any you change your mind about',
      'Or send a message straight away, if you prefer',
      'Hourly, daily or weekly automations while the app is open',
    ],
    media: 'queues',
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
    title: 'Signed updates',
    description:
      'Updates are installed from inside the app only with a valid signature over the version and the file’s checksum.',
  },
  {
    title: 'You stay in control',
    description:
      'Risky commands such as rm -rf, sudo or a force push pause until you approve them.',
  },
  {
    title: 'Local first',
    description: 'Code, chats, diffs and usage stay on your machine. No background analytics.',
  },
];

/** Keyboard shortcuts strip (from the desktop USER_GUIDE). Keys in Mac notation, space-separated; "or" separates alternatives. */
export const shortcuts: { keys: string; action: string }[] = [
  { keys: '⌘ N', action: 'New conversation' },
  { keys: '⌘ 1–9', action: 'Switch account' },
  { keys: '⌘ D', action: 'Review the diff' },
  { keys: 'Y or N', action: 'Approve or deny' },
  { keys: '⌘ ⇧ A', action: 'Accounts' },
  { keys: '⌘ /', action: 'All shortcuts' },
];
