import type { OS } from './downloads';
import { engineRequirement } from './releases';

export type Requirements = {
  /** One-line summary shown under the download buttons. */
  summary: string;
  /** Full list for the requirements section. */
  items: string[];
};

/**
 * Minimum system requirements per OS. Windows and Linux are the systems the
 * builds are made and checked on.
 */
export const requirements: Record<OS, Requirements> = {
  mac: {
    summary: 'Requires macOS 11 (Big Sur) or later on Apple Silicon.',
    items: [
      'macOS 11 (Big Sur) or later',
      'Apple Silicon (M1 or newer). There is no Intel build yet',
      'About 200 MB of free disk space',
    ],
  },
  windows: {
    summary: 'Requires Windows 10 (64-bit) or later.',
    items: ['Windows 10 or 11, 64-bit', 'x64 processor', 'About 200 MB of free disk space'],
  },
  linux: {
    summary: 'Requires a 64-bit distribution from 2022 or later, such as Ubuntu 22.04.',
    items: [
      'A 64-bit distribution with glibc 2.35 or later (Ubuntu 22.04+, Debian 12+, Fedora 36+)',
      'GTK 3',
      'x64 processor',
      'libsecret and a keyring (GNOME Keyring or KWallet) for secure credential storage',
      'About 200 MB of free disk space',
    ],
  },
};

/** Needed on every OS, in addition to the list above. */
export const commonRequirements: string[] = [
  `${engineRequirement.name} ${engineRequirement.minVersion} or later, signed in at least once`,
  'Git, for isolated worktrees per task',
  'One or more of your own Google accounts with Antigravity access',
];
