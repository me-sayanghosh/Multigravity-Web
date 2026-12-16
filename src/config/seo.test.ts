import { describe, expect, it } from 'vitest';
import { useCases } from '../content/useCases';
import indexHtml from '../../index.html?raw';
import {
  buildMeta,
  keywordsFor,
  pageSeo,
  render404Html,
  renderPageHtml,
  seoPaths,
  structuredData,
} from './seo';
import { sitemapPaths } from './sitemap';
import { site } from './site';

const graphOf = (path: string) =>
  (structuredData(path) as { '@graph': { '@type': string }[] })['@graph'];
const typesOf = (path: string) => graphOf(path).map((node) => node['@type']);

describe('page SEO data', () => {
  it('covers exactly the pages in the sitemap', () => {
    expect([...seoPaths()].sort()).toEqual([...sitemapPaths()].sort());
  });

  it('gives every page its own title and description, within search-result lengths', () => {
    const seen = new Set<string>();
    for (const path of seoPaths()) {
      const { title, names } = buildMeta({ path });
      expect(title.length, `${path} title`).toBeLessThanOrEqual(65);
      expect(names.description.length, `${path} description`).toBeGreaterThan(50);
      expect(names.description.length, `${path} description`).toBeLessThanOrEqual(190);
      expect(seen.has(title), `${path} repeats a title`).toBe(false);
      seen.add(title);
    }
  });

  it('has a title and keywords for every use case', () => {
    for (const useCase of useCases) {
      const entry = pageSeo(`/use-cases/${useCase.slug}`);
      expect(entry?.title).toBe(useCase.seoTitle);
      expect(entry?.keywords.length).toBeGreaterThan(0);
    }
  });

  it('puts page keywords first and never repeats one', () => {
    const list = keywordsFor('/').split(', ');
    expect(list[0]).toBe('run multiple Antigravity agents');
    expect(new Set(list).size).toBe(list.length);
  });
});

describe('index.html defaults', () => {
  it('match what <Seo path="/"> sets, so crawlers without JavaScript see the same tags', () => {
    const meta = buildMeta({ path: '/' });
    expect(indexHtml).toContain(`<title>${meta.title}</title>`);
    expect(indexHtml).toContain(`href="${meta.canonical}"`);
    for (const content of [...Object.values(meta.names), ...Object.values(meta.properties)]) {
      expect(indexHtml).toContain(`content="${content}"`);
    }
  });
});

describe('structured data', () => {
  it('describes the organization and website on every page', () => {
    for (const path of seoPaths()) {
      expect(typesOf(path)).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
    }
  });

  it('adds the app and the FAQ to the home page, and the app to the download page', () => {
    expect(typesOf('/')).toEqual(expect.arrayContaining(['SoftwareApplication', 'FAQPage']));
    expect(typesOf('/download')).toContain('SoftwareApplication');
    expect(typesOf('/security')).not.toContain('SoftwareApplication');
  });

  it('adds a breadcrumb trail to inner pages, through "Use cases" for a use case', () => {
    const trail = graphOf('/use-cases/solo-developer').find(
      (node) => node['@type'] === 'BreadcrumbList',
    ) as unknown as { itemListElement: { name: string; item: string }[] };
    expect(trail.itemListElement.map((item) => item.name)).toEqual([
      'Home',
      'Use cases',
      'Solo developer',
    ]);
    expect(trail.itemListElement.at(-1)?.item).toBe(`${site.url}/use-cases/solo-developer`);
    expect(typesOf('/')).not.toContain('BreadcrumbList');
  });

  it('makes no price claim', () => {
    expect(JSON.stringify(structuredData('/'))).not.toContain('"offers"');
  });

  it('is null for a page that is not in the list', () => {
    expect(structuredData('/nowhere')).toBeNull();
  });
});

describe('renderPageHtml', () => {
  const page = renderPageHtml(indexHtml, '/security');

  it('writes the page’s own title, description and canonical URL', () => {
    const meta = buildMeta({ path: '/security' });
    expect(page).toContain(`<title>${meta.title}</title>`);
    expect(page).toContain(`<link rel="canonical" href="${site.url}/security" />`);
    expect(page).toContain(`<meta property="og:url" content="${site.url}/security" />`);
    expect(page).toContain(`<meta name="description" content="${meta.names.description}" />`);
    expect(page).not.toContain(`<title>${site.seo.homeTitle}</title>`);
  });

  it('does not repeat a tag', () => {
    expect(page.match(/<title>/g)).toHaveLength(1);
    expect(page.match(/rel="canonical"/g)).toHaveLength(1);
    expect(page.match(/name="description"/g)).toHaveLength(1);
    expect(page.match(/property="og:title"/g)).toHaveLength(1);
    expect(page.match(/application\/ld\+json/g)).toHaveLength(1);
  });

  it('embeds structured data that parses, with no way to close the script early', () => {
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(page)![1]!;
    expect(JSON.parse(json)['@graph']).toBeInstanceOf(Array);
    expect(json).not.toContain('</');
  });

  it('includes a plain HTML copy with the heading and links to the other pages', () => {
    expect(page).toContain('<noscript><main><h1>Security</h1>');
    expect(page).toContain('href="/download"');
    expect(page).not.toContain('href="/security"');
  });

  it('puts the FAQ answers in the home page copy', () => {
    expect(renderPageHtml(indexHtml, '/')).toContain('Can I run multiple Antigravity agents');
  });
});

describe('render404Html', () => {
  const page = render404Html(indexHtml);

  it('is kept out of search results and has no canonical URL', () => {
    expect(page).toContain('<meta name="robots" content="noindex" />');
    expect(page).not.toContain('rel="canonical"');
    expect(page).toContain(`<title>Page not found · ${site.name}</title>`);
  });
});
