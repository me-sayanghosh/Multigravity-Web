export type FaqItem = { question: string; answer: string };

export const faq: FaqItem[] = [
  {
    question: 'What do I need before installing MultiGravity?',
    answer:
      'Install the Antigravity CLI (agy) 1.5.19 or later and Git. MultiGravity drives the official CLI you already have; it does not replace it.',
  },
  {
    question: 'Does MultiGravity see my passwords or tokens?',
    answer:
      'No. Each account signs in through the CLI’s own Google sign-in, inside an isolated profile folder. MultiGravity never reads, copies or stores passwords or OAuth tokens.',
  },
  {
    question: 'Can I use accounts that are not mine?',
    answer:
      'No. MultiGravity is for your own accounts only. It never pools quota or moves a task to another account; each task stays on the account you picked.',
  },
  {
    question: 'Will parallel agents overwrite each other’s changes?',
    answer:
      'No. Every task that edits a folder works on its own git worktree branch. Changes reach your checkout only when you approve them.',
  },
  {
    question: 'How does the mobile companion stay private?',
    answer:
      'Your phone and desktop pair with a QR code and share keys directly. Messages are end-to-end encrypted, and the relay only forwards ciphertext. You can also skip the relay and connect over Tailscale.',
  },
  {
    question: 'Which builds should I download?',
    answer:
      'On a Mac, choose Apple Silicon for M-series chips and Intel otherwise. On Windows and Linux, most PCs are x64; choose ARM64 for Snapdragon and other ARM machines. The download page picks one for you.',
  },
  {
    question: 'Is MultiGravity made by Google?',
    answer:
      'No. MultiGravity is an independent project that works with the Antigravity CLI. It is not affiliated with or endorsed by Google.',
  },
];
