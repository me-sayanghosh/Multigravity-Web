import { describe, expect, it } from 'vitest';
import { checksumCommand } from './checksumCommand';

describe('checksumCommand', () => {
  it('uses each OS’s own tool', () => {
    expect(checksumCommand('mac', 'a.dmg')).toBe('shasum -a 256 ~/Downloads/a.dmg');
    expect(checksumCommand('windows', 'a.exe')).toMatch(
      /^Get-FileHash .*a\.exe -Algorithm SHA256$/,
    );
    expect(checksumCommand('linux', 'a.deb')).toBe('sha256sum ~/Downloads/a.deb');
  });
});
