import {
  downloads as allDownloads,
  findDownload,
  type Arch,
  type DownloadAsset,
  type Format,
  type OS,
} from '@/config/downloads';

export type PlatformInput = {
  os: OS | null;
  arch: Arch | null;
  archConfident: boolean;
};

export type Recommendation = {
  /** The build to put on the main button. */
  primary: DownloadAsset;
  /** Other builds for the same OS, most likely first (e.g. the other arch, or the .deb). */
  alternatives: DownloadAsset[];
  /** False when the arch was guessed; the UI should make the alternatives easy to find. */
  certain: boolean;
};

/**
 * Used when the arch is unknown:
 *   mac     Apple Silicon: every Mac sold since 2020 uses it
 *   windows x64: by far the most common Windows hardware
 *   linux   x64
 */
const defaultArch: Record<OS, Arch> = { mac: 'arm64', windows: 'x64', linux: 'x64' };

/** Preferred package per OS. AppImage runs on any distribution, so it beats .deb. */
const preferredFormat: Record<OS, Format> = { mac: 'dmg', windows: 'exe', linux: 'AppImage' };

/**
 * Picks the build to recommend for a visitor. Returns null when the OS is
 * unknown (phones, ChromeOS, unrecognised browsers): the caller then sends
 * people to the full download page instead.
 */
export function recommendDownload(
  platform: PlatformInput,
  list: DownloadAsset[] = allDownloads,
): Recommendation | null {
  const { os } = platform;
  if (!os) return null;

  const arch = platform.arch ?? defaultArch[os];
  const primary =
    findDownload(os, arch, preferredFormat[os], list) ?? findDownload(os, arch, undefined, list);
  if (!primary) return null;

  const rank = (asset: DownloadAsset) =>
    // Same arch, other format (e.g. .deb) first; then the other arch in the preferred format.
    (asset.arch === arch ? 0 : 2) + (asset.format === preferredFormat[os] ? 0 : 1);

  const alternatives = list
    .filter((asset) => asset.os === os && asset.id !== primary.id)
    .sort((a, b) => rank(a) - rank(b));

  return {
    primary,
    alternatives,
    certain: platform.arch !== null && platform.archConfident,
  };
}
