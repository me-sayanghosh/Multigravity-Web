import { describe, expect, it } from 'vitest';
import { buildDownloads, downloads, downloadsFor, findDownload } from './downloads';

describe('download matrix', () => {
  it('covers every OS × arch × format the desktop app is packaged for', () => {
    expect(downloads.map((d) => d.id).sort()).toEqual([
      'linux-x64-targz',
      'mac-arm64-dmg',
      'windows-x64-exe',
    ]);
  });

  it('has unique ids and file names', () => {
    expect(new Set(downloads.map((d) => d.id)).size).toBe(downloads.length);
    expect(new Set(downloads.map((d) => d.fileName)).size).toBe(downloads.length);
  });

  it('uses the names the release workflow publishes, which carry no version', () => {
    const list = buildDownloads({ version: '2.0.0', date: '2027-01-01', tag: 'v2.0.0' });
    expect(findDownload('mac', 'arm64', 'dmg', list)?.fileName).toBe(
      'MultiGravity-macos-arm64.dmg',
    );
    expect(findDownload('windows', 'x64', 'exe', list)?.fileName).toBe(
      'MultiGravity-windows-x64.exe',
    );
    expect(findDownload('linux', 'x64', 'tar.gz', list)?.fileName).toBe(
      'MultiGravity-linux-x64.tar.gz',
    );
  });

  it('points every asset at the GitHub release for its tag', () => {
    for (const d of downloads) {
      expect(d.url).toMatch(
        /^https:\/\/github\.com\/me-sayanghosh\/multigravity-releases\/releases\/download\/v\d+\.\d+\.\d+\//,
      );
      expect(d.url.endsWith(d.fileName)).toBe(true);
    }
  });

  it('filters by OS', () => {
    expect(downloadsFor('mac')).toHaveLength(1);
    expect(downloadsFor('windows')).toHaveLength(1);
    expect(downloadsFor('linux')).toHaveLength(1);
  });
});
