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
      'No. MultiGravity is for your own accounts only. When one of them runs out of quota, a chat can continue on another of yours; you can turn that off in Settings.',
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
    question: 'Which build should I download?',
    answer:
      'There is one build per system: Apple Silicon for Macs, and x64 for Windows and Linux. Intel Macs and ARM PCs are not supported yet. The install command on the download page picks the right one.',
  },
  {
    question: 'Is MultiGravity made by Google?',
    answer:
      'No. MultiGravity is an independent project that works with the Antigravity CLI. It is not affiliated with or endorsed by Google.',
  },
];
