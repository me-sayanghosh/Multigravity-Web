import { site } from './site';

export type Release = {
  /** SemVer without the leading "v", e.g. "0.1.0". */
  version: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** Git tag the release assets are attached to. */
  tag: string;
};

/**
 * Showcase mode: the download links follow the real release naming scheme
 * but no assets are published yet. The download page shows a "demo build"
 * note while this is true.
 */
export const IS_SHOWCASE: boolean = false;

/** Every published release, newest first. Versions come from the desktop CHANGELOG.md (0.1.3 was never published; 0.1.4 carries it). */
export const releases: Release[] = [
  { version: '0.1.10', date: '2026-12-27', tag: 'v0.1.10' },
  { version: '0.1.9', date: '2026-12-21', tag: 'v0.1.9' },
  { version: '0.1.8', date: '2026-12-21', tag: 'v0.1.8' },
  { version: '0.1.7', date: '2026-12-19', tag: 'v0.1.7' },
  { version: '0.1.6', date: '2026-12-16', tag: 'v0.1.6' },
  { version: '0.1.5', date: '2026-12-16', tag: 'v0.1.5' },
  { version: '0.1.4', date: '2026-12-16', tag: 'v0.1.4' },
  { version: '0.1.2', date: '2026-12-16', tag: 'v0.1.2' },
  { version: '0.1.1', date: '2026-12-16', tag: 'v0.1.1' },
  { version: '0.1.0', date: '2026-12-15', tag: 'v0.1.0' },
];

export const latestRelease: Release = releases[0] as Release;

/** Minimum Antigravity CLI (agy) version MultiGravity supports (docs/ENGINE_PIN.json). */
export const engineRequirement = {
  name: 'Antigravity CLI (agy)',
  minVersion: '1.5.19',
  range: '>=1.5.19 <2.0.0',
} as const;

export function releaseUrl(release: Release = latestRelease): string {
  return `${site.repo.url}/releases/tag/${release.tag}`;
}

export function assetUrl(fileName: string, release: Release = latestRelease): string {
  return `${site.repo.url}/releases/download/${release.tag}/${fileName}`;
}

export function formatReleaseDate(release: Release, locale = 'en-US'): string {
  return new Date(`${release.date}T00:00:00Z`).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
