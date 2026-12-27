export type FaqItem = { question: string; answer: string };

export const faq: FaqItem[] = [
  {
    question: 'What is MultiGravity?',
    answer:
      'MultiGravity is a desktop app for macOS, Windows and Linux that runs Google’s Antigravity CLI agents in parallel, each task in its own git worktree, and continues a chat on your next Google account when one runs out of quota. It is an independent project.',
  },
  {
    question: 'Can I run multiple Antigravity agents at the same time?',
    answer:
      'Yes. Every task that edits a folder runs on its own git worktree branch, so several agents can work on one project without overwriting each other. You review the changes and approve them before they reach your checkout.',
  },
  {
    question: 'Can I use more than one Google account with Antigravity?',
    answer:
      'Yes, your own accounts. Each one signs in through the CLI’s Google sign-in inside its own isolated profile folder, and you can switch between them or add more later from Accounts & Settings.',
  },
  {
    question: 'What happens when an Antigravity account runs out of quota?',
    answer:
      'MultiGravity can continue the chat on the next of your accounts, so the agent keeps working. You can turn this off in Settings if you would rather decide yourself.',
  },
  {
    question: 'How do I install MultiGravity?',
    answer:
      'On macOS (Apple silicon) or Linux (x64), run curl -fsSL https://multigravity.space/install.sh | sh. On Windows (x64), run powershell -c "irm https://multigravity.space/install.ps1 | iex" in Command Prompt or PowerShell. Or download the installer from the download page.',
  },
  {
    question: 'Which operating systems does MultiGravity run on?',
    answer:
      'Apple Silicon Macs, 64-bit Windows 10 and 11, and 64-bit Linux such as Ubuntu 22.04 and later. Intel Macs and ARM PCs are not supported yet.',
  },
  {
    question: 'What do I need before installing MultiGravity?',
    answer:
      'Only Git. MultiGravity drives Google’s official Antigravity CLI and installs it with one click if you do not have it yet.',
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
    question: 'Which build should I download?',
    answer:
      'There is one build per system: Apple Silicon for Macs, and x64 for Windows and Linux. Intel Macs and ARM PCs are not supported yet. The install command on the download page picks the right one.',
  },
  {
    question: 'What happens after the 48-hour free trial?',
    answer:
      'MultiGravity becomes read-only: your chats stay there to read and export, but new tasks and messages need MultiGravity Pro. Pro is one payment for a lifetime license key, $20, or $10 with the limited-time launch offer.',
  },
  {
    question: 'How do I add my MultiGravity Pro license key?',
    answer:
      'After checkout the key is shown on the thank-you page and emailed to you by Dodo Payments. In MultiGravity, open Settings, choose License, paste the key and choose Activate. The app checks the key online once and then works offline too.',
  },
  {
    question: 'Can I use my license on more than one computer?',
    answer:
      'Yes, one key works on up to 3 of your computers. To move it, open Settings → License on the old computer and choose Deactivate, then activate the key on the new one.',
  },
  {
    question: 'Is MultiGravity made by Google?',
    answer:
      'No. MultiGravity is an independent project that works with the Antigravity CLI. It is not affiliated with or endorsed by Google.',
  },
];
