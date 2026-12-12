import { findDownload, type OS } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { site } from '@/config/site';

export type CliSnippet = {
  /** Header label, e.g. "Terminal" or "PowerShell". */
  title: string;
  code: string;
};

const repo = `${site.repo.owner}/${site.repo.name}`;

/**
 * Commands that fetch the latest build from the terminal. These download the
 * same GitHub Release files as the buttons; there is no install script or
 * package-manager listing, so none is advertised.
 */
export function cliSnippets(os: OS): CliSnippet[] {
  const tag = latestRelease.tag;
  switch (os) {
    case 'mac': {
      const dmg = findDownload('mac', 'arm64', 'dmg')!;
      return [
        {
          title: 'Terminal (Apple Silicon)',
          code: `curl -LO ${dmg.url}\nopen ${dmg.fileName}`,
        },
        {
          title: 'GitHub CLI',
          code: `gh release download ${tag} --repo ${repo} --pattern '*-arm64.dmg'`,
        },
      ];
    }
    case 'windows': {
      const exe = findDownload('windows', 'x64', 'exe')!;
      return [
        {
          title: 'PowerShell (x64)',
          code: `Invoke-WebRequest ${exe.url} -OutFile ${exe.fileName}\n.\\${exe.fileName}`,
        },
        {
          title: 'GitHub CLI',
          code: `gh release download ${tag} --repo ${repo} --pattern '*-x64.exe'`,
        },
      ];
    }
    case 'linux': {
      const appImage = findDownload('linux', 'x64', 'AppImage')!;
      const deb = findDownload('linux', 'x64', 'deb')!;
      return [
        {
          title: 'AppImage (x64)',
          code: `curl -LO ${appImage.url}\nchmod +x ${appImage.fileName}\n./${appImage.fileName}`,
        },
        {
          title: 'Debian package (x64)',
          code: `curl -LO ${deb.url}\nsudo apt install ./${deb.fileName}`,
        },
      ];
    }
  }
}
