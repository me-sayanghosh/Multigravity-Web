import { assetUrl, latestRelease, type Release } from './releases';
import releaseAssets from './releaseAssets.json';

export type OS = 'mac' | 'windows' | 'linux';
export type Arch = 'arm64' | 'x64';
export type Format = 'dmg' | 'exe' | 'AppImage' | 'deb';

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
  exe: 'Installer (.exe)',
  AppImage: 'AppImage',
  deb: 'Debian package (.deb)',
};

/** Shape of releaseAssets.json, written by scripts/sync-downloads.mjs. */
export type PublishedAssets = {
  tag: string | null;
  assets: Record<string, { size: number; sha256: string | null }>;
};

/**
 * File names follow the artifactName patterns in the desktop app's
 * apps/desktop/electron-builder.yml, so real release assets drop in unchanged:
 *   mac   ${productName}-${version}-${arch}.dmg
 *   win   ${productName}-Setup-${version}-${arch}.exe
 *   linux ${productName}-${version}-${arch}.AppImage   (x86_64 / arm64)
 *   deb   multi-gravity_${version}_${arch}.deb          (amd64 / arm64)
 */
export function buildDownloads(
  release: Release = latestRelease,
  published: PublishedAssets = releaseAssets,
): DownloadAsset[] {
  const v = release.version;
  // Real sizes and checksums, once `npm run sync:downloads` has filled them in for this tag.
  const known = published.tag === release.tag ? published.assets : {};
  const asset = (
    os: OS,
    arch: Arch,
    format: Format,
    archLabel: string,
    fileName: string,
  ): DownloadAsset => ({
    id: `${os}-${arch}-${format.toLowerCase()}`,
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
    asset('mac', 'arm64', 'dmg', 'Apple Silicon', `MultiGravity-${v}-arm64.dmg`),
    asset('mac', 'x64', 'dmg', 'Intel', `MultiGravity-${v}-x64.dmg`),
    asset('windows', 'x64', 'exe', 'x64', `MultiGravity-Setup-${v}-x64.exe`),
    asset('windows', 'arm64', 'exe', 'ARM64', `MultiGravity-Setup-${v}-arm64.exe`),
    asset('linux', 'x64', 'AppImage', 'x64', `MultiGravity-${v}-x86_64.AppImage`),
    asset('linux', 'arm64', 'AppImage', 'ARM64', `MultiGravity-${v}-arm64.AppImage`),
    asset('linux', 'x64', 'deb', 'x64', `multi-gravity_${v}_amd64.deb`),
    asset('linux', 'arm64', 'deb', 'ARM64', `multi-gravity_${v}_arm64.deb`),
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
