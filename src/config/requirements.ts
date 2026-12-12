import type { OS } from './downloads';
import { engineRequirement } from './releases';

export type Requirements = {
  /** One-line summary shown under the download buttons. */
  summary: string;
  /** Full list for the requirements section. */
  items: string[];
};

/**
 * Minimum system requirements per OS. The app is built on Electron 36
 * (see electron-builder.yml), which sets the OS floors below.
 */
export const requirements: Record<OS, Requirements> = {
  mac: {
    summary: 'Requires macOS 11 (Big Sur) or later.',
    items: [
      'macOS 11 (Big Sur) or later',
      'Apple Silicon (M1 or newer) or Intel processor',
      'About 500 MB of free disk space',
    ],
  },
  windows: {
    summary: 'Requires Windows 10 (64-bit) or later.',
    items: [
      'Windows 10 or 11, 64-bit',
      'x64 or ARM64 processor',
      'About 500 MB of free disk space',
    ],
  },
  linux: {
    summary: 'Requires glibc 2.28 or later (Ubuntu 20.04+, Debian 10+, Fedora 36+).',
    items: [
      'A 64-bit distribution with glibc 2.28 or later (Ubuntu 20.04+, Debian 10+, Fedora 36+, RHEL 8+)',
      'x64 or ARM64 processor',
      'libsecret and a keyring (GNOME Keyring or KWallet) for secure credential storage',
      'About 500 MB of free disk space',
    ],
  },
};

/** Needed on every OS, in addition to the list above. */
export const commonRequirements: string[] = [
  `${engineRequirement.name} ${engineRequirement.minVersion} or later, signed in at least once`,
  'Git, for isolated worktrees per task',
  'One or more of your own Google accounts with Antigravity access',
];
