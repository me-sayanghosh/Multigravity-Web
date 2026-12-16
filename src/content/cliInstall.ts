import type { OS } from '@/config/downloads';
import { site } from '@/config/site';

export type CliSnippet = {
  /** Header label, e.g. "Terminal" or "PowerShell". */
  title: string;
  code: string;
};

/**
 * The install command. Both addresses redirect to the script attached to the
 * newest release, which checks the download's SHA-256 before installing it.
 */
export function cliSnippets(os: OS): CliSnippet[] {
  return os === 'windows'
    ? [
        {
          title: 'Command Prompt or PowerShell',
          code: `powershell -c "irm ${site.url}/install.ps1 | iex"`,
        },
      ]
    : [{ title: 'Terminal', code: `curl -fsSL ${site.url}/install.sh | sh` }];
}
