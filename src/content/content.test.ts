import { describe, expect, it } from 'vitest';
import { releases } from '@/config/releases';
import { changelog } from './changelog';
import { faq } from './faq';
import { features } from './features';
import { useCases } from './useCases';

describe('content', () => {
  it('has a changelog entry for every release, in the same order', () => {
    expect(changelog.map((e) => e.version)).toEqual(releases.map((r) => r.version));
  });

  it('uses unique ids and slugs', () => {
    expect(new Set(features.map((f) => f.id)).size).toBe(features.length);
    expect(new Set(useCases.map((u) => u.slug)).size).toBe(useCases.length);
  });

  it('uses URL-safe use-case slugs', () => {
    for (const u of useCases) expect(u.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('has no empty FAQ answers', () => {
    for (const item of faq) expect(item.answer.trim().length).toBeGreaterThan(20);
  });
});
