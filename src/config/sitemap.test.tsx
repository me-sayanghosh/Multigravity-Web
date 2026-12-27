import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '@/app/App';
import { renderRobots, renderSitemap, sitemapPaths } from './sitemap';

describe('sitemap', () => {
  it('lists absolute URLs with a lastmod date', () => {
    const xml = renderSitemap('https://example.com', '2026-01-02');
    expect(xml).toContain('<loc>https://example.com/download</loc>');
    expect(xml).toContain('<lastmod>2026-01-02</lastmod>');
    expect(xml.match(/<url>/g)).toHaveLength(sitemapPaths().length);
  });

  it.each(sitemapPaths())('%s is a real page, not the 404', async (path) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
    const h1 = await screen.findByRole('heading', { level: 1 });
    expect(h1).not.toHaveTextContent('Page not found');
  });
});

describe('robots.txt', () => {
  it('allows crawling, hides the dev pages and points to the sitemap', () => {
    const robots = renderRobots('https://example.com');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /_ui');
    expect(robots).toContain('Disallow: /thanks');
    expect(robots).toContain('Sitemap: https://example.com/sitemap.xml');
  });
});
