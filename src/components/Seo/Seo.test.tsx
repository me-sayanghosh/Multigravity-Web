import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { site } from '@/config/site';
import { Seo } from './Seo';

const meta = (selector: string) => document.head.querySelector<HTMLMetaElement>(selector)?.content;

describe('Seo', () => {
  it('sets the title, description, canonical and share tags', () => {
    render(<Seo title="Download" description="Get it." path="/download" />);
    expect(document.title).toBe(`Download · ${site.name}`);
    expect(meta('meta[name="description"]')).toBe('Get it.');
    expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(
      `${site.url}/download`,
    );
    expect(meta('meta[property="og:url"]')).toBe(`${site.url}/download`);
    expect(meta('meta[property="og:image"]')).toBe(`${site.url}/og-image.png`);
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(meta('meta[name="robots"]')).toBe('index, follow');
  });

  it('updates tags in place rather than adding duplicates', () => {
    const { rerender } = render(<Seo title="One" path="/one" />);
    rerender(<Seo title="Two" path="/two" noindex />);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(meta('meta[name="robots"]')).toBe('noindex');
    expect(document.title).toBe(`Two · ${site.name}`);
  });

  it('uses the tagline on the home page', () => {
    render(<Seo path="/" />);
    expect(document.title).toBe(`${site.name}: ${site.tagline}`);
  });
});
