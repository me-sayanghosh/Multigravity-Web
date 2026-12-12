import { describe, expect, it } from 'vitest';
import { recommendDownload, type PlatformInput } from './recommendDownload';

const platform = (p: Partial<PlatformInput>): PlatformInput => ({
  os: null,
  arch: null,
  archConfident: false,
  ...p,
});

const ids = (r: ReturnType<typeof recommendDownload>) => ({
  primary: r?.primary.id,
  alternatives: r?.alternatives.map((a) => a.id),
  certain: r?.certain,
});

describe('recommendDownload', () => {
  it('returns null when the OS is unknown', () => {
    expect(recommendDownload(platform({ os: null }))).toBeNull();
  });

  it('recommends the exact Mac build when the arch is known', () => {
    expect(
      ids(recommendDownload(platform({ os: 'mac', arch: 'x64', archConfident: true }))),
    ).toEqual({ primary: 'mac-x64-dmg', alternatives: ['mac-arm64-dmg'], certain: true });
  });

  it('defaults Macs to Apple Silicon when unsure, and says it is a guess', () => {
    expect(ids(recommendDownload(platform({ os: 'mac' })))).toEqual({
      primary: 'mac-arm64-dmg',
      alternatives: ['mac-x64-dmg'],
      certain: false,
    });
  });

  it('defaults Windows to x64 and offers ARM64', () => {
    expect(ids(recommendDownload(platform({ os: 'windows' })))).toEqual({
      primary: 'windows-x64-exe',
      alternatives: ['windows-arm64-exe'],
      certain: false,
    });
  });

  it('treats a guessed arch as uncertain', () => {
    const r = recommendDownload(platform({ os: 'windows', arch: 'x64', archConfident: false }));
    expect(r?.certain).toBe(false);
  });

  it('prefers AppImage on Linux, then the .deb for the same arch, then the other arch', () => {
    expect(
      ids(recommendDownload(platform({ os: 'linux', arch: 'arm64', archConfident: true }))),
    ).toEqual({
      primary: 'linux-arm64-appimage',
      alternatives: ['linux-arm64-deb', 'linux-x64-appimage', 'linux-x64-deb'],
      certain: true,
    });
  });

  it('returns null when the list has no build for the OS', () => {
    expect(recommendDownload(platform({ os: 'mac' }), [])).toBeNull();
  });
});
