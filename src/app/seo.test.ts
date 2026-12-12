import { describe, expect, it } from 'vitest';
import { buildMeta } from '@/components/Seo';
import html from '../../index.html?raw';

describe('index.html defaults', () => {
  it('match what <Seo path="/"> sets, so crawlers without JavaScript see the same tags', () => {
    const meta = buildMeta({ path: '/' });
    expect(html).toContain(`<title>${meta.title}</title>`);
    expect(html).toContain(`href="${meta.canonical}"`);
    for (const content of [...Object.values(meta.names), ...Object.values(meta.properties)]) {
      expect(html).toContain(`content="${content}"`);
    }
  });
});
