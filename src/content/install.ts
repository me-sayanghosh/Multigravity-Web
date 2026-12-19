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
    'Choose Continue with Google. Your browser opens by itself to finish the sign-in, or use Copy sign-in link to finish in another browser. On Windows, Google then shows a code: paste it into MultiGravity. MultiGravity installs the Antigravity CLI in the background and opens your workspace. Add more accounts later from Accounts & Settings.',
};

/** Install steps for the downloaded file, per OS. */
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
              title: 'Allow it once',
              description:
                'The app is not notarized by Apple, so macOS blocks a copy downloaded in a browser. Open it, then choose Open Anyway under System Settings → Privacy & Security. The install command above avoids this step.',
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
              title: 'Run the program',
              description:
                'Double-click the .exe in your Downloads folder. It needs no installation. The command above also adds it to the Start menu.',
            },
            {
              title: 'If SmartScreen appears',
              description:
                'The program is not signed for Windows yet, so SmartScreen can warn about it. Check the SHA-256 checksum, then choose More info → Run anyway.',
            },
            signIn,
          ],
        },
      ];
    case 'linux': {
      const archive = findDownload('linux', 'x64')!.fileName;
      return [
        {
          steps: [
            {
              title: 'Unpack it',
              description: 'The archive holds one program, multigravity.',
              command: `tar -xzf ~/Downloads/${archive}`,
            },
            { title: 'Run it', description: 'From the same folder.', command: './multigravity' },
            signIn,
          ],
        },
      ];
    }
  }
}
