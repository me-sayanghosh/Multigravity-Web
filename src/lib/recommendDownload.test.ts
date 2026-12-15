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

  it('recommends the Mac build on Apple Silicon', () => {
    expect(
      ids(recommendDownload(platform({ os: 'mac', arch: 'arm64', archConfident: true }))),
    ).toEqual({ primary: 'mac-arm64-dmg', alternatives: [], certain: true });
  });

  it('recommends nothing for an Intel Mac, which has no build', () => {
    expect(recommendDownload(platform({ os: 'mac', arch: 'x64', archConfident: true }))).toBeNull();
  });

  it('defaults to Apple Silicon and x64 when unsure, and says it is a guess', () => {
    expect(ids(recommendDownload(platform({ os: 'mac' })))).toMatchObject({
      primary: 'mac-arm64-dmg',
      certain: false,
    });
    expect(ids(recommendDownload(platform({ os: 'windows' })))).toMatchObject({
      primary: 'windows-x64-exe',
      certain: false,
    });
  });

  it('treats a guessed arch as uncertain', () => {
    const r = recommendDownload(platform({ os: 'windows', arch: 'x64', archConfident: false }));
    expect(r?.certain).toBe(false);
  });

  it('returns null when the list has no build for the OS', () => {
    expect(recommendDownload(platform({ os: 'mac' }), [])).toBeNull();
  });
});
