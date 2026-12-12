import type { IconName } from '@/components/Icon';
import { engineRequirement } from '@/config/releases';

export type Prerequisite = {
  icon: IconName;
  title: string;
  description: string;
};

/**
 * What MultiGravity needs on every OS. It ships its own runtime (Electron),
 * so Node.js is not one of them.
 */
export const prerequisites: Prerequisite[] = [
  {
    icon: 'terminal',
    title: `${engineRequirement.name} ${engineRequirement.minVersion}+`,
    description: `MultiGravity runs Google's own CLI for every account (supported range ${engineRequirement.range}). It looks in ~/.local/bin and on your PATH, or you can set a custom path in the app.`,
  },
  {
    icon: 'branch',
    title: 'Git',
    description:
      'Each task gets its own git worktree, so parallel agents never touch your checkout. Read-only folders work without it.',
  },
  {
    icon: 'lock',
    title: 'Your Google accounts',
    description:
      'One or more personal or business Google accounts with Antigravity access. Each signs in through your browser into its own isolated profile.',
  },
  {
    icon: 'check',
    title: 'No Node.js needed',
    description: 'The app bundles its own runtime. Download, install and sign in.',
  },
];
