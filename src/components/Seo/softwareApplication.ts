import { engineRequirement, latestRelease } from '@/config/releases';
import { site } from '@/config/site';
import { absoluteUrl, DEFAULT_IMAGE } from './meta';

/**
 * schema.org SoftwareApplication for the desktop app. No `offers`: the site
 * makes no pricing claim, so none is stated here either.
 */
export function softwareApplication() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: site.name,
    description: site.description,
    url: absoluteUrl('/'),
    image: absoluteUrl(DEFAULT_IMAGE),
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS 11+ (Apple Silicon), Windows 10+ (64-bit), Linux (64-bit)',
    softwareVersion: latestRelease.version,
    datePublished: latestRelease.date,
    downloadUrl: absoluteUrl('/download'),
    softwareRequirements: `${engineRequirement.name} ${engineRequirement.minVersion} or later; Git`,
    storageRequirements: '200 MB',
  } as const;
}
