import type { OS } from '@/config/downloads';

/** The command that prints a file's SHA-256 checksum on each OS. */
export function checksumCommand(os: OS, fileName: string): string {
  switch (os) {
    case 'mac':
      return `shasum -a 256 ~/Downloads/${fileName}`;
    case 'windows':
      return `Get-FileHash $HOME\\Downloads\\${fileName} -Algorithm SHA256`;
    case 'linux':
      return `sha256sum ~/Downloads/${fileName}`;
  }
}
