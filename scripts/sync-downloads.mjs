// Fills in real file sizes and SHA-256 checksums from a published GitHub Release.
//
//   npm run sync:downloads                      # latest release in src/config/releases.ts
//   npm run sync:downloads -- --tag v1.2.0
//   npm run sync:downloads -- --from-file release.json   # a saved API response (offline / tests)
//   npm run sync:downloads -- --hash-downloads  # last resort: download each file and hash it
//
// (--out <file> writes somewhere else.) Writes src/config/releaseAssets.json, which buildDownloads() merges into the
// download matrix. Set GITHUB_TOKEN to avoid the anonymous API rate limit.
// Exits 1 if a file the site links to is missing from the release.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'src/config/releaseAssets.json');

/**
 * The files the site links to for a version. Must match buildDownloads() in
 * src/config/downloads.ts (sync-downloads.test.mjs checks).
 */
export function expectedFileNames(version) {
  return [
    `MultiGravity-${version}-arm64.dmg`,
    `MultiGravity-${version}-x64.dmg`,
    `MultiGravity-Setup-${version}-x64.exe`,
    `MultiGravity-Setup-${version}-arm64.exe`,
    `MultiGravity-${version}-x86_64.AppImage`,
    `MultiGravity-${version}-arm64.AppImage`,
    `multi-gravity_${version}_amd64.deb`,
    `multi-gravity_${version}_arm64.deb`,
  ];
}

/** "<hex>  <name>" or "<hex> *<name>" lines (sha256sum / shasum output) → { name: hex }. */
export function parseChecksumFile(text) {
  const sums = {};
  for (const line of text.split('\n')) {
    const match = line.trim().match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    if (match) sums[path.basename(match[2])] = match[1].toLowerCase();
  }
  return sums;
}

/** "sha256:<hex>" → "<hex>"; anything else → null. */
export function parseDigest(digest) {
  const match = /^sha256:([a-f0-9]{64})$/i.exec(digest ?? '');
  return match ? match[1].toLowerCase() : null;
}

/**
 * Pure core: from a GitHub release API response (plus optional checksum-file
 * contents and locally computed hashes) build the file → {size, sha256} map
 * for the expected files, and report what is missing.
 */
export function buildAssetMap(release, version, { checksums = {}, hashed = {} } = {}) {
  const byName = new Map((release.assets ?? []).map((asset) => [asset.name, asset]));
  const assets = {};
  const missing = [];
  const unverified = [];
  for (const name of expectedFileNames(version)) {
    const asset = byName.get(name);
    if (!asset) {
      missing.push(name);
      continue;
    }
    const sha256 = parseDigest(asset.digest) ?? checksums[name] ?? hashed[name] ?? null;
    if (!sha256) unverified.push(name);
    assets[name] = { size: asset.size, sha256 };
  }
  return { assets, missing, unverified };
}

function argValue(args, flag) {
  const i = args.indexOf(flag);
  return i === -1 ? undefined : args[i + 1];
}

function defaults() {
  const releases = fs.readFileSync(path.join(root, 'src/config/releases.ts'), 'utf8');
  const site = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf8');
  const tag = /tag: '(v[^']+)'/.exec(releases)?.[1];
  const owner = /owner: '([^']+)'/.exec(site)?.[1];
  const name = /repo: \{[^}]*?name: '([^']+)'/s.exec(site)?.[1];
  return { tag, repo: owner && name ? `${owner}/${name}` : undefined };
}

async function getJson(url, token) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'multigravity-web-sync',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`);
  return response.json();
}

async function getBytesHash(url) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok || !response.body) throw new Error(`${url} → HTTP ${response.status}`);
  const hash = crypto.createHash('sha256');
  for await (const chunk of response.body) hash.update(chunk);
  return hash.digest('hex');
}

async function main() {
  const args = process.argv.slice(2);
  const fallback = defaults();
  const tag = argValue(args, '--tag') ?? fallback.tag;
  const repo = argValue(args, '--repo') ?? fallback.repo;
  if (!tag || !repo) throw new Error('Could not work out the tag/repo; pass --tag and --repo.');
  const version = tag.replace(/^v/, '');
  const token = process.env.GITHUB_TOKEN;

  const fromFile = argValue(args, '--from-file');
  const release = fromFile
    ? JSON.parse(fs.readFileSync(fromFile, 'utf8'))
    : await getJson(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, token);
  if (release.draft) console.warn('! This release is still a draft; its files are not public.');

  // Fall back to a published checksums file when GitHub has no digest for an asset.
  let checksums = {};
  const sumsAsset = (release.assets ?? []).find((a) =>
    /^(SHA256SUMS|checksums?)(\.txt)?$/i.test(a.name),
  );
  if (sumsAsset && !fromFile) {
    const response = await fetch(sumsAsset.browser_download_url);
    if (response.ok) checksums = parseChecksumFile(await response.text());
  }

  let result = buildAssetMap(release, version, { checksums });
  if (args.includes('--hash-downloads') && result.unverified.length) {
    const hashed = {};
    for (const name of result.unverified) {
      const asset = release.assets.find((a) => a.name === name);
      console.log(`  hashing ${name} (${Math.round(asset.size / 1e6)} MB)…`);
      hashed[name] = await getBytesHash(asset.browser_download_url);
    }
    result = buildAssetMap(release, version, { checksums, hashed });
  }

  console.log(`\n${repo} ${tag}`);
  for (const [name, { size, sha256 }] of Object.entries(result.assets)) {
    console.log(
      `  ✓ ${name}  ${(size / 1e6).toFixed(1)} MB  ${sha256 ? sha256.slice(0, 12) + '…' : 'NO CHECKSUM'}`,
    );
  }
  for (const name of result.missing) console.log(`  ✗ ${name}  missing from the release`);

  if (result.missing.length) {
    console.error(
      `\n${result.missing.length} expected file(s) are not on the release; nothing written.`,
    );
    process.exit(1);
  }
  const target = argValue(args, '--out') ?? outFile;
  fs.writeFileSync(target, JSON.stringify({ tag, assets: result.assets }, null, 2) + '\n');
  console.log(`\nWrote ${path.relative(root, target)}.`);
  if (result.unverified.length) {
    console.warn(
      `! ${result.unverified.length} file(s) have no checksum. Publish a SHA256SUMS file, or re-run with --hash-downloads.`,
    );
  }
  console.log(
    'Next: set IS_SHOWCASE = false in src/config/releases.ts (see docs/RELEASE_LINKS.md).',
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
