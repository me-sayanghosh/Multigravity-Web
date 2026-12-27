/**
 * Everything search engines and share cards read, in one place: the title,
 * description and keywords of every page, the structured data, and the code
 * that writes them into each built HTML file.
 *
 * Imported by the app (through components/Seo) and by vite.config.ts, so it
 * uses relative imports only and touches no browser API.
 */
import { faq } from '../content/faq';
import { privacy, terms } from '../content/legal';
import { useCases } from '../content/useCases';
import { engineRequirement, latestRelease } from './releases';
import { site } from './site';

export const DEFAULT_IMAGE = '/og-image.png';
export const IMAGE_ALT =
  'MultiGravity: a desktop app that runs Antigravity agents in parallel, each in its own git worktree.';

export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${site.url}${pathOrUrl}`;
}

export function documentTitle(title?: string): string {
  return title ? `${title} · ${site.name}` : site.seo.homeTitle;
}

// ---------------------------------------------------------------------------
// Pages

export type PageSeo = {
  path: string;
  /** Page title; the site name is added. Omit on the home page. */
  title?: string;
  description: string;
  /** Searches this page should answer, added to the site-wide keywords. */
  keywords: string[];
  /** Heading of the page, for the no-JavaScript copy. */
  heading: string;
  /** schema.org type of the page itself. */
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage';
};

const pages: PageSeo[] = [
  {
    path: '/',
    description: site.description,
    keywords: ['run multiple Antigravity agents', 'Antigravity account failover'],
    heading: site.tagline,
  },
  {
    path: '/product',
    title: 'Features: Parallel Agents, Worktrees, Failover',
    description:
      'Run Antigravity agents in parallel with a git worktree per task, diff review, approvals, task queues and automatic failover between your own Google accounts.',
    keywords: [
      'git worktree AI agents',
      'AI agent diff review',
      'Antigravity task queue',
      'Antigravity account failover',
    ],
    heading: 'Everything for running agents in parallel',
  },
  {
    path: '/download',
    title: 'Download for macOS, Windows and Linux',
    description: `Download MultiGravity ${latestRelease.version} for macOS (Apple Silicon), Windows (x64) and Linux (x64). One install command, signed updates, checksums for every file.`,
    keywords: [
      'download MultiGravity',
      'Antigravity desktop app download',
      'MultiGravity for Mac',
      'MultiGravity for Windows',
      'MultiGravity for Linux',
    ],
    heading: 'Download MultiGravity',
  },
  {
    path: '/use-cases',
    title: 'Use Cases for Parallel Antigravity Agents',
    description:
      'How developers use MultiGravity to run several Antigravity agents at once, keep every change reviewable and stay in control.',
    keywords: ['parallel AI coding agents', 'AI coding agent workflow', 'Antigravity workflow'],
    heading: 'Use cases',
    type: 'CollectionPage',
  },
  ...useCases.map((useCase): PageSeo => ({
    path: `/use-cases/${useCase.slug}`,
    title: useCase.seoTitle,
    description: useCase.summary,
    keywords: useCase.keywords,
    heading: useCase.title,
  })),
  {
    path: '/releases',
    title: 'Release Notes and Changelog',
    description:
      'Every MultiGravity release with its changelog and downloads for macOS, Windows and Linux. Follow new versions with the Atom feed.',
    keywords: ['MultiGravity changelog', 'MultiGravity release notes', 'MultiGravity updates'],
    heading: 'What’s new in MultiGravity',
    type: 'CollectionPage',
  },
  {
    path: '/security',
    title: 'Security and Account Isolation',
    description:
      'How MultiGravity keeps each Google account in its own isolated profile, keeps agents inside your folders, and never reads your passwords or tokens.',
    keywords: [
      'secure AI coding agents',
      'AI agent permissions',
      'Antigravity security',
      'sandboxed AI agents',
    ],
    heading: 'Security',
  },
  {
    path: privacy.path,
    title: privacy.title,
    description:
      'MultiGravity keeps your code, chats and usage history on your own computer, collects no background analytics and never receives your Google password or tokens.',
    keywords: ['MultiGravity privacy'],
    heading: privacy.title,
  },
  {
    path: terms.path,
    title: terms.title,
    description:
      'What you agree to when you use MultiGravity: your own Google accounts only, compliance with Google’s Antigravity terms, and your responsibility for the tasks and permissions you give agents.',
    keywords: ['MultiGravity terms'],
    heading: terms.title,
  },
];

/** Paths of every page with its own SEO entry (the same list as the sitemap). */
export function seoPaths(): string[] {
  return pages.map((page) => page.path);
}

export function pageSeo(path: string): PageSeo | undefined {
  return pages.find((page) => page.path === path);
}

// ---------------------------------------------------------------------------
// Meta tags

export type MetaInput = {
  /** Page title; the site name is appended. Defaults to the page's own entry. */
  title?: string;
  description?: string;
  /** Path of the page, e.g. "/download". Builds the canonical URL. */
  path: string;
  /** Absolute or root-relative share image. */
  image?: string;
  /** Keep the page out of search results (404). */
  noindex?: boolean;
};

/** Site-wide and page keywords, without repeats. Search engines mostly ignore them. */
export function keywordsFor(path: string): string {
  const own = pageSeo(path)?.keywords ?? [];
  return [...new Set([...own, ...site.seo.keywords])].join(', ');
}

/** Every tag the page should carry, keyed by the attribute that identifies it. */
export function buildMeta({ title, description, path, image, noindex }: MetaInput) {
  const entry = pageSeo(path);
  const fullTitle = documentTitle(title ?? entry?.title);
  const text = description ?? entry?.description ?? site.description;
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image ?? DEFAULT_IMAGE);
  return {
    title: fullTitle,
    canonical: url,
    names: {
      description: text,
      keywords: keywordsFor(path),
      robots: noindex
        ? 'noindex'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      'twitter:card': 'summary_large_image',
      'twitter:title': fullTitle,
      'twitter:description': text,
      'twitter:image': imageUrl,
      'twitter:image:alt': IMAGE_ALT,
    },
    properties: {
      'og:type': 'website',
      'og:site_name': site.name,
      'og:title': fullTitle,
      'og:description': text,
      'og:url': url,
      'og:image': imageUrl,
      'og:image:alt': IMAGE_ALT,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:locale': 'en_US',
    },
  };
}

// ---------------------------------------------------------------------------
// Structured data (schema.org, as JSON-LD)

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;
const applicationId = `${site.url}/#software`;

function organization() {
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.name,
    url: absoluteUrl('/'),
    logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
    sameAs: [site.repo.url],
  };
}

function website() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: absoluteUrl('/'),
    name: site.name,
    description: site.description,
    inLanguage: site.locale,
    publisher: { '@id': organizationId },
  };
}

/**
 * schema.org SoftwareApplication for the desktop app. No `offers`: the plans
 * on the home page are front end only, with no checkout behind them, so no
 * price is stated here until there is one.
 */
export function softwareApplication() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': applicationId,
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
    featureList: site.seo.features,
    keywords: site.seo.keywords.join(', '),
    publisher: { '@id': organizationId },
  } as const;
}

function faqPage() {
  return {
    '@type': 'FAQPage',
    '@id': `${site.url}/#faq`,
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function breadcrumbs(path: string, title: string) {
  const trail = [{ name: 'Home', url: absoluteUrl('/') }];
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'use-cases' && parts.length > 1) {
    trail.push({ name: 'Use cases', url: absoluteUrl('/use-cases') });
  }
  trail.push({ name: title, url: absoluteUrl(path) });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** The structured data of one page: one @graph, so entities can point at each other. */
export function structuredData(path: string) {
  const entry = pageSeo(path);
  if (!entry) return null;
  // Inside a @graph the context is stated once, at the top.
  const application: Record<string, unknown> = { ...softwareApplication() };
  delete application['@context'];
  const graph: object[] = [organization(), website()];
  if (path === '/' || path === '/download') graph.push(application);
  if (path === '/') graph.push(faqPage());
  if (path !== '/') {
    graph.push({
      '@type': entry.type ?? 'WebPage',
      '@id': `${absoluteUrl(path)}#webpage`,
      url: absoluteUrl(path),
      name: documentTitle(entry.title),
      description: entry.description,
      isPartOf: { '@id': websiteId },
      inLanguage: site.locale,
      primaryImageOfPage: absoluteUrl(DEFAULT_IMAGE),
    });
    graph.push(breadcrumbs(path, entry.heading));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// ---------------------------------------------------------------------------
// Static HTML for every page

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces a meta tag of the template, or adds one before </head> if there is none. */
function setMeta(html: string, attribute: 'name' | 'property', key: string, content: string) {
  const tag = `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`;
  const existing = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*/?>`);
  return existing.test(html)
    ? html.replace(existing, () => tag)
    : html.replace('</head>', () => `    ${tag}\n  </head>`);
}

/** Plain HTML copy of what the page is about, for crawlers and visitors without JavaScript. */
function fallbackContent(path: string): string {
  const entry = pageSeo(path);
  if (!entry) return '';
  const links = pages
    .filter((page) => !page.path.startsWith('/use-cases/') && page.path !== path)
    .map((page) => `<li><a href="${page.path}">${escapeText(page.title ?? site.name)}</a></li>`)
    .join('');
  const questions =
    path === '/'
      ? `<h2>Questions, answered</h2>${faq
          .map((item) => `<h3>${escapeText(item.question)}</h3><p>${escapeText(item.answer)}</p>`)
          .join('')}`
      : '';
  return `<noscript><main><h1>${escapeText(entry.heading)}</h1><p>${escapeText(
    entry.description,
  )}</p>${questions}<nav aria-label="Pages"><ul>${links}</ul></nav></main></noscript>`;
}

/**
 * The built index.html, turned into the file for one page: its own title,
 * description, canonical URL, share tags, structured data and a plain HTML
 * copy, so nothing depends on a crawler running JavaScript.
 */
export function renderPageHtml(template: string, path: string): string {
  const meta = buildMeta({ path });
  let html = template.replace(
    /<title>[^<]*<\/title>/,
    () => `<title>${escapeText(meta.title)}</title>`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    () => `<link rel="canonical" href="${meta.canonical}" />`,
  );
  for (const [key, content] of Object.entries(meta.names))
    html = setMeta(html, 'name', key, content);
  for (const [key, content] of Object.entries(meta.properties)) {
    html = setMeta(html, 'property', key, content);
  }
  const { google, bing } = site.seo.verification;
  if (google) html = setMeta(html, 'name', 'google-site-verification', google);
  if (bing) html = setMeta(html, 'name', 'msvalidate.01', bing);
  const data = structuredData(path);
  if (data) {
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      () => `    <script type="application/ld+json">${json}</script>\n  </head>`,
    );
  }
  return html.replace(
    '<div id="root"></div>',
    () => `<div id="root"></div>\n    ${fallbackContent(path)}`,
  );
}

/** Checkout pages: served as real pages, but kept out of search results. */
export const privatePages: Record<string, string> = {
  '/buy': 'Buy MultiGravity Pro',
  '/thanks': 'Thank you',
};

/** The file for a page search engines should skip: its title, noindex, no canonical URL. */
export function renderPrivatePageHtml(template: string, title: string): string {
  let html = template.replace(
    /<title>[^<]*<\/title>/,
    () => `<title>${escapeText(documentTitle(title))}</title>`,
  );
  html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, '');
  return setMeta(html, 'name', 'robots', 'noindex');
}

/** The file for unknown URLs: kept out of search results, and with no canonical URL. */
export function render404Html(template: string): string {
  return renderPrivatePageHtml(template, 'Page not found');
}
