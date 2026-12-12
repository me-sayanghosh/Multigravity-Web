import { describe, expect, it } from 'vitest';
import { buildMeta } from '@/components/Seo';

// Vite resolves this at test time; a missing file fails the import.
const images = import.meta.glob('/public/og-image.png', { eager: true, query: '?url' });

describe('share image', () => {
  it('exists where the share tags point', () => {
    expect(Object.keys(images)).toEqual(['/public/og-image.png']);
    expect(buildMeta({ path: '/' }).properties['og:image']).toMatch(/\/og-image\.png$/);
  });
});
