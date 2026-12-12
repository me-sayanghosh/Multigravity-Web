import { describe, expect, it } from 'vitest';
import { features } from '@/content/features';
import { isScreenshotKey, screenshots } from './index';

describe('screenshots', () => {
  it('has alt text and both formats at three widths for every screenshot', () => {
    for (const shot of Object.values(screenshots)) {
      expect(shot.alt.length).toBeGreaterThan(10);
      expect(shot.avif).toMatch(/640w, .*960w, .*1440w$/);
      expect(shot.webp).toMatch(/640w, .*960w, .*1440w$/);
    }
  });

  it('covers every feature that is not illustrated in code', () => {
    const illustrated = new Set(['mobile']);
    for (const feature of features) {
      if (!illustrated.has(feature.media)) expect(isScreenshotKey(feature.media)).toBe(true);
    }
  });
});
