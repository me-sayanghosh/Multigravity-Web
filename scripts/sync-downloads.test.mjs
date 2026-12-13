import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDownloads } from '../src/config/downloads';
import {
  buildAssetMap,
  expectedFileNames,
  parseChecksumFile,
  parseDigest,
} from './sync-downloads.mjs';

const HEX_A = 'a'.repeat(64);
const HEX_B = 'b'.repeat(64);
const script = path.resolve(import.meta.dirname, 'sync-downloads.mjs');

/** A GitHub release API response with every expected file. */
function release(version, { digest = true, skip = [] } = {}) {
  return {
    draft: false,
    assets: expectedFileNames(version)
      .filter((name) => !skip.includes(name))
      .map((name, i) => ({
        name,
        size: 1_000_000 * (i + 1),
        digest: digest ? `sha256:${HEX_A}` : null,
        browser_download_url: `https://example.test/${name}`,
      })),
  };
}

describe('expectedFileNames', () => {
  it('is exactly the set of files the download page links to', () => {
    const release = { version: '2.3.4', tag: 'v2.3.4', date: '2027-01-01' };
    const onSite = buildDownloads(release).map((asset) => asset.fileName);
    expect(expectedFileNames('2.3.4').sort()).toEqual(onSite.sort());
  });
});

describe('parseChecksumFile', () => {
  it('reads sha256sum and shasum output, with or without the binary marker', () => {
    const text = `${HEX_A}  MultiGravity-1.0.0-arm64.dmg\n${HEX_B} *dist/x.exe\nnot a checksum line\n`;
    expect(parseChecksumFile(text)).toEqual({
      'MultiGravity-1.0.0-arm64.dmg': HEX_A,
      'x.exe': HEX_B,
    });
  });
});

describe('parseDigest', () => {
  it('accepts only sha256 digests', () => {
    expect(parseDigest(`sha256:${HEX_A.toUpperCase()}`)).toBe(HEX_A);
    expect(parseDigest('sha1:abc')).toBeNull();
    expect(parseDigest(null)).toBeNull();
  });
});

describe('buildAssetMap', () => {
  it('maps every expected file to its size and checksum', () => {
    const { assets, missing, unverified } = buildAssetMap(release('1.2.0'), '1.2.0');
    expect(Object.keys(assets)).toHaveLength(8);
    expect(assets['MultiGravity-1.2.0-arm64.dmg']).toEqual({ size: 1_000_000, sha256: HEX_A });
    expect(missing).toEqual([]);
    expect(unverified).toEqual([]);
  });

  it('reports files missing from the release', () => {
    const skip = ['multi-gravity_1.2.0_amd64.deb'];
    const { assets, missing } = buildAssetMap(release('1.2.0', { skip }), '1.2.0');
    expect(missing).toEqual(skip);
    expect(assets).not.toHaveProperty(skip[0]);
  });

  it('falls back to a checksums file, then to nothing, and says which are unverified', () => {
    const name = 'MultiGravity-1.2.0-arm64.dmg';
    const { assets, unverified } = buildAssetMap(release('1.2.0', { digest: false }), '1.2.0', {
      checksums: { [name]: HEX_B },
    });
    expect(assets[name].sha256).toBe(HEX_B);
    expect(unverified).toHaveLength(7);
    expect(assets['MultiGravity-1.2.0-x64.dmg'].sha256).toBeNull();
  });

  it('ignores files that are not ones the site links to', () => {
    const extra = release('1.2.0');
    extra.assets.push({ name: 'latest-mac.yml', size: 5, digest: null });
    expect(Object.keys(buildAssetMap(extra, '1.2.0').assets)).toHaveLength(8);
  });
});

describe('buildDownloads with synced data', () => {
  const rel = { version: '1.2.0', tag: 'v1.2.0', date: '2027-01-01' };
  const name = 'MultiGravity-1.2.0-arm64.dmg';

  it('shows real size and checksum for the matching tag', () => {
    const published = { tag: 'v1.2.0', assets: { [name]: { size: 42, sha256: HEX_A } } };
    const mac = buildDownloads(rel, published).find((a) => a.fileName === name);
    expect(mac).toMatchObject({ size: 42, sha256: HEX_A });
    // Files the release did not list stay unknown rather than invented.
    expect(buildDownloads(rel, published).filter((a) => a.size === null)).toHaveLength(7);
  });

  it('ignores data synced for a different release', () => {
    const published = { tag: 'v1.1.0', assets: { [name]: { size: 42, sha256: HEX_A } } };
    expect(buildDownloads(rel, published).every((a) => a.size === null && a.sha256 === null)).toBe(
      true,
    );
  });
});

describe('the command', () => {
  function run(release, extra = []) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-sync-'));
    const input = path.join(dir, 'release.json');
    const out = path.join(dir, 'out.json');
    fs.writeFileSync(input, JSON.stringify(release));
    const result = spawnSync(
      process.execPath,
      [script, '--tag', 'v1.2.0', '--repo', 'o/r', '--from-file', input, '--out', out, ...extra],
      { encoding: 'utf8' },
    );
    return {
      result,
      out,
      written: fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null,
    };
  }

  it('writes the asset file for a complete release', () => {
    const { result, written } = run(release('1.2.0'));
    expect(result.status).toBe(0);
    expect(written.tag).toBe('v1.2.0');
    expect(Object.keys(written.assets)).toHaveLength(8);
  });

  it('exits 1 and writes nothing when a file is missing', () => {
    const { result, written } = run(release('1.2.0', { skip: ['MultiGravity-1.2.0-x64.dmg'] }));
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('✗ MultiGravity-1.2.0-x64.dmg');
    expect(written).toBeNull();
  });

  it('warns about files without a checksum but still writes', () => {
    const { result, written } = run(release('1.2.0', { digest: false }));
    expect(result.status).toBe(0);
    expect(result.stderr).toContain('no checksum');
    expect(written.assets['MultiGravity-1.2.0-x64.dmg'].sha256).toBeNull();
  });
});
