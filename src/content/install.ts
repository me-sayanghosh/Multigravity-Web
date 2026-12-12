import { findDownload, type OS } from '@/config/downloads';

export type InstallStep = {
  title: string;
  description: string;
  /** Terminal command for the step, if any. */
  command?: string;
};

export type InstallGuide = {
  /** Label for the guide, e.g. "AppImage". Only set when an OS has more than one. */
  label?: string;
  steps: InstallStep[];
};

const signIn: InstallStep = {
  title: 'Sign in',
  description:
    'Choose Continue with Google (or Use Business Account). Your browser finishes the sign-in and MultiGravity opens your workspace. Add more accounts later from Accounts & Settings.',
};

/** Install steps per OS, using the x64 file names (the ARM64 steps are the same). */
export function installGuides(os: OS): InstallGuide[] {
  switch (os) {
    case 'mac':
      return [
        {
          steps: [
            {
              title: 'Open the disk image',
              description: 'Double-click the .dmg file in your Downloads folder.',
            },
            {
              title: 'Drag MultiGravity to Applications',
              description: 'Then eject the disk image.',
            },
            {
              title: 'Open MultiGravity',
              description:
                'Launch it from Applications or Launchpad. The first time, macOS asks you to confirm opening an app downloaded from the internet.',
            },
            signIn,
          ],
        },
      ];
    case 'windows':
      return [
        {
          steps: [
            {
              title: 'Run the installer',
              description: 'Double-click the Setup .exe in your Downloads folder.',
            },
            {
              title: 'If SmartScreen appears',
              description:
                'New releases can show a SmartScreen prompt until they build up reputation. Check the publisher and the SHA-256 checksum, then choose More info → Run anyway.',
            },
            {
              title: 'Open MultiGravity',
              description: 'Launch it from the Start menu.',
            },
            signIn,
          ],
        },
      ];
    case 'linux': {
      const appImage = findDownload('linux', 'x64', 'AppImage')!.fileName;
      const deb = findDownload('linux', 'x64', 'deb')!.fileName;
      return [
        {
          label: 'AppImage',
          steps: [
            {
              title: 'Make it executable',
              description: 'AppImages run without installation once they are marked executable.',
              command: `chmod +x ~/Downloads/${appImage}`,
            },
            {
              title: 'Run it',
              description: 'Or double-click it in your file manager.',
              command: `~/Downloads/${appImage}`,
            },
            signIn,
          ],
        },
        {
          label: 'Debian package',
          steps: [
            {
              title: 'Install the package',
              description:
                'apt installs MultiGravity and its dependencies (libsecret and a keyring).',
              command: `sudo apt install ~/Downloads/${deb}`,
            },
            {
              title: 'Open MultiGravity',
              description: 'Launch it from your applications menu, or run multi-gravity.',
            },
            signIn,
          ],
        },
      ];
    }
  }
}
