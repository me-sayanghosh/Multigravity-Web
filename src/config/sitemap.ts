// Also imported by vite.config.ts to write sitemap.xml and robots.txt.
import { useCases } from '../content/useCases';
import { latestRelease } from './releases';
import { site } from './site';

/** Every public page, for sitemap.xml. Dev pages and the 404 are left out. */
export function sitemapPaths(): string[] {
  return [
    '/',
    '/product',
    '/download',
    '/use-cases',
    ...useCases.map((useCase) => `/use-cases/${useCase.slug}`),
    '/releases',
    '/security',
    '/privacy',
    '/terms',
  ];
}

export function renderSitemap(
  origin: string = site.url,
  lastmod: string = latestRelease.date,
): string {
  const urls = sitemapPaths()
    .map(
      (path) =>
        `  <url>\n    <loc>${origin}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function renderRobots(origin: string = site.url): string {
  return `User-agent: *\nAllow: /\nDisallow: /_tokens\nDisallow: /_ui\nDisallow: /buy\nDisallow: /thanks\n\nSitemap: ${origin}/sitemap.xml\n`;
}
