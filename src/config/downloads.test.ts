import { describe, expect, it } from 'vitest';
import { buildDownloads, downloads, downloadsFor, findDownload } from './downloads';

describe('download matrix', () => {
  it('covers every OS × arch × format the desktop app is packaged for', () => {
    expect(downloads.map((d) => d.id).sort()).toEqual(
      [
        'linux-arm64-appimage',
        'linux-arm64-deb',
        'linux-x64-appimage',
        'linux-x64-deb',
        'mac-arm64-dmg',
        'mac-x64-dmg',
        'windows-arm64-exe',
        'windows-x64-exe',
      ].sort(),
    );
  });

  it('has unique ids and file names', () => {
    expect(new Set(downloads.map((d) => d.id)).size).toBe(downloads.length);
    expect(new Set(downloads.map((d) => d.fileName)).size).toBe(downloads.length);
  });

  it('builds file names from the electron-builder patterns', () => {
    const list = buildDownloads({ version: '2.0.0', date: '2027-01-01', tag: 'v2.0.0' });
    expect(findDownload('mac', 'arm64', 'dmg', list)?.fileName).toBe(
      'MultiGravity-2.0.0-arm64.dmg',
    );
    expect(findDownload('windows', 'x64', 'exe', list)?.fileName).toBe(
      'MultiGravity-Setup-2.0.0-x64.exe',
    );
    expect(findDownload('linux', 'x64', 'AppImage', list)?.fileName).toBe(
      'MultiGravity-2.0.0-x86_64.AppImage',
    );
    expect(findDownload('linux', 'x64', 'deb', list)?.fileName).toBe(
      'multi-gravity_2.0.0_amd64.deb',
    );
  });

  it('points every asset at the GitHub release for its tag', () => {
    for (const d of downloads) {
      expect(d.url).toMatch(
        /^https:\/\/github\.com\/multigravity\/multigravity\/releases\/download\/v\d+\.\d+\.\d+\//,
      );
      expect(d.url.endsWith(d.fileName)).toBe(true);
    }
  });

  it('filters by OS', () => {
    expect(downloadsFor('mac')).toHaveLength(2);
    expect(downloadsFor('windows')).toHaveLength(2);
    expect(downloadsFor('linux')).toHaveLength(4);
  });
});
