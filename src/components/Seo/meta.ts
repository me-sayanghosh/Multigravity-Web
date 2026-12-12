import { site } from '@/config/site';

export type MetaInput = {
  /** Page title; the site name is appended. Omit on the home page. */
  title?: string;
  description?: string;
  /** Path of the page, e.g. "/download". Builds the canonical URL. */
  path: string;
  /** Absolute or root-relative share image. */
  image?: string;
  /** Keep the page out of search results (404). */
  noindex?: boolean;
};

export const DEFAULT_IMAGE = '/og-image.png';

export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${site.url}${pathOrUrl}`;
}

export function documentTitle(title?: string): string {
  return title ? `${title} · ${site.name}` : `${site.name}: ${site.tagline}`;
}

/** Every tag the page should carry, keyed by the attribute that identifies it. */
export function buildMeta({
  title,
  description = site.description,
  path,
  image,
  noindex,
}: MetaInput) {
  const fullTitle = documentTitle(title);
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image ?? DEFAULT_IMAGE);
  return {
    title: fullTitle,
    canonical: url,
    names: {
      description,
      robots: noindex ? 'noindex' : 'index, follow',
      'twitter:card': 'summary_large_image',
      'twitter:title': fullTitle,
      'twitter:description': description,
      'twitter:image': imageUrl,
    },
    properties: {
      'og:type': 'website',
      'og:site_name': site.name,
      'og:title': fullTitle,
      'og:description': description,
      'og:url': url,
      'og:image': imageUrl,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:locale': 'en_US',
    },
  };
}
