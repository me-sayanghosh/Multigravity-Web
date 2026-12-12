import { useEffect } from 'react';
import { buildMeta, type MetaInput } from './meta';

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.content = content;
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = href;
}

/**
 * Sets the page's title, description, canonical URL and share tags. It
 * updates the defaults in index.html in place, so tags are never duplicated.
 */
export function Seo(props: MetaInput) {
  const { title, description, path, image, noindex } = props;

  useEffect(() => {
    const meta = buildMeta({ title, description, path, image, noindex });
    document.title = meta.title;
    upsertCanonical(meta.canonical);
    for (const [key, content] of Object.entries(meta.names)) upsertMeta('name', key, content);
    for (const [key, content] of Object.entries(meta.properties)) {
      upsertMeta('property', key, content);
    }
  }, [title, description, path, image, noindex]);

  return null;
}
