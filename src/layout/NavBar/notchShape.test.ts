import { describe, expect, it } from 'vitest';
import { notchBody, notchPath, RELEASE, type NotchLayout } from './notchShape';

const desktop: NotchLayout = {
  width: 1440,
  notch: { width: 920, bottom: 72 },
  pill: { width: 820, top: 12, height: 66 },
};
const tablet: NotchLayout = {
  width: 820,
  notch: { width: 740, bottom: 72 },
  pill: { width: 708, top: 12, height: 66 },
};
const phone: NotchLayout = {
  width: 390,
  notch: { width: 390, bottom: 62 },
  pill: { width: 366, top: 10, height: 60 },
};

/** Every coordinate pair in the path after its starting point, in order. */
function points(path: string): [x: number, y: number][] {
  return [...path.replace(/^M[^A-Z]+/, '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
}

describe('notchBody', () => {
  it('goes from the docked notch to the floating pill', () => {
    expect(notchBody(desktop, 0)).toEqual({ left: 260, right: 1180, top: 0, bottom: 72 });
    expect(notchBody(desktop, 1)).toEqual({ left: 310, right: 1130, top: 12, bottom: 78 });
  });

  it('stays on the top edge until it is released', () => {
    expect(notchBody(desktop, RELEASE).top).toBe(0);
    expect(notchBody(desktop, RELEASE + 0.1).top).toBeGreaterThan(0);
  });
});

describe('notchPath', () => {
  it('spans the page while docked, and only the pill once it floats', () => {
    expect(notchPath(desktop, 0)).toMatch(/^M0 0H1440/);
    const xs = points(notchPath(desktop, 1)).map(([x]) => x);
    expect(Math.min(...xs)).toBe(310);
    expect(Math.max(...xs)).toBe(1130);
  });

  it('is mirrored left to right at every moment', () => {
    for (const progress of [0, 0.2, RELEASE, 0.7, 1]) {
      const all = points(notchPath(desktop, progress));
      const xs = all.map(([x]) => x).sort((a, b) => a - b);
      const mirrored = all.map(([x]) => 1440 - x).sort((a, b) => a - b);
      xs.forEach((x, i) => expect(x).toBeCloseTo(mirrored[i]!, 1));
    }
  });

  it('never folds over itself beside the notch when space is tight', () => {
    // From the screen corner on the right, the outline only ever goes left to the notch.
    const top = points(notchPath(tablet, 0)).slice(0, 8);
    top.slice(1).forEach(([x], i) => expect(x).toBeLessThanOrEqual(top[i]![0]));
  });

  it('has no bezel on a phone', () => {
    const corners = points(notchPath(phone, 0)).filter(([, y]) => y > 0 && y < 20);
    expect(corners).toEqual([]);
  });
});
