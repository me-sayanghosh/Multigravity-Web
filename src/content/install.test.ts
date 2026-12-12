import { describe, expect, it } from 'vitest';
import { downloads } from '@/config/downloads';
import { installGuides } from './install';

describe('installGuides', () => {
  it('gives every OS at least one guide ending in sign-in', () => {
    for (const os of ['mac', 'windows', 'linux'] as const) {
      const guides = installGuides(os);
      expect(guides.length).toBeGreaterThan(0);
      for (const guide of guides) expect(guide.steps.at(-1)?.title).toBe('Sign in');
    }
  });

  it('only names files that are actually offered', () => {
    const files = new Set(downloads.map((d) => d.fileName));
    for (const guide of installGuides('linux')) {
      for (const step of guide.steps) {
        const named = step.command?.match(/Downloads\/(\S+)/)?.[1];
        if (named) expect(files.has(named)).toBe(true);
      }
    }
  });
});
