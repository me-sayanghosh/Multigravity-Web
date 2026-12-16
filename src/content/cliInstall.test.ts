import { describe, expect, it } from 'vitest';
import { cliSnippets } from './cliInstall';

describe('cliSnippets', () => {
  it('gives each OS the command for its own script', () => {
    const install = 'curl -fsSL https://multigravity.space/install.sh | sh';
    expect(cliSnippets('mac').map((s) => s.code)).toEqual([install]);
    expect(cliSnippets('linux').map((s) => s.code)).toEqual([install]);
    expect(cliSnippets('windows').map((s) => s.code)).toEqual([
      'powershell -c "irm https://multigravity.space/install.ps1 | iex"',
    ]);
  });
});
