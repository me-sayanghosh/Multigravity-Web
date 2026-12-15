import { assetUrl, latestRelease, type Release } from './releases';
import releaseAssets from './releaseAssets.json';

export type OS = 'mac' | 'windows' | 'linux';
export type Arch = 'arm64' | 'x64';
export type Format = 'dmg' | 'exe' | 'tar.gz';

export type DownloadAsset = {
  /** Stable id, e.g. "mac-arm64-dmg". */
  id: string;
  os: OS;
  arch: Arch;
  format: Format;
  /** Button label, e.g. "Download for Apple Silicon". */
  label: string;
  /** Short architecture name shown next to the label, e.g. "Apple Silicon". */
  archLabel: string;
  fileName: string;
  url: string;
  /** File size in bytes. null until a real release is published. */
  size: number | null;
  /** SHA-256 checksum (hex). null until a real release is published. */
  sha256: string | null;
};

export const osLabels: Record<OS, string> = {
  mac: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

export const formatLabels: Record<Format, string> = {
  dmg: 'Disk image (.dmg)',
  exe: 'Program (.exe)',
  'tar.gz': 'Archive (.tar.gz)',
};

/** Shape of releaseAssets.json, written by scripts/sync-downloads.mjs. */
export type PublishedAssets = {
  tag: string | null;
  assets: Record<string, { size: number; sha256: string | null }>;
};

/**
 * The files the desktop app's release workflow publishes. Their names carry no
 * version, so a link to the newest release never changes.
 */
export function buildDownloads(
  release: Release = latestRelease,
  published: PublishedAssets = releaseAssets,
): DownloadAsset[] {
  // Real sizes and checksums, once `npm run sync:downloads` has filled them in for this tag.
  const known = published.tag === release.tag ? published.assets : {};
  const asset = (
    os: OS,
    arch: Arch,
    format: Format,
    archLabel: string,
    fileName: string,
  ): DownloadAsset => ({
    id: `${os}-${arch}-${format.replace('.', '')}`,
    os,
    arch,
    format,
    archLabel,
    label: `Download for ${archLabel}`,
    fileName,
    url: assetUrl(fileName, release),
    size: known[fileName]?.size ?? null,
    sha256: known[fileName]?.sha256 ?? null,
  });

  return [
    asset('mac', 'arm64', 'dmg', 'Apple Silicon', 'MultiGravity-macos-arm64.dmg'),
    asset('windows', 'x64', 'exe', 'x64', 'MultiGravity-windows-x64.exe'),
    asset('linux', 'x64', 'tar.gz', 'x64', 'MultiGravity-linux-x64.tar.gz'),
  ];
}

/** Downloads for the latest release. */
export const downloads: DownloadAsset[] = buildDownloads();

export function downloadsFor(os: OS, list: DownloadAsset[] = downloads): DownloadAsset[] {
  return list.filter((d) => d.os === os);
}

export function findDownload(
  os: OS,
  arch: Arch,
  format?: Format,
  list: DownloadAsset[] = downloads,
): DownloadAsset | undefined {
  return list.find((d) => d.os === os && d.arch === arch && (!format || d.format === format));
}
