import { describe, expect, it } from 'vitest';
import palette from './tokens/palette.css?raw';

/** Hex value of a palette token, read from palette.css. */
function hex(token: string): string {
  const match = palette.match(new RegExp(`--palette-${token}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!match) throw new Error(`no --palette-${token}`);
  return match[1]!;
}

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

// Text colour → the surfaces it sits on (semantic.css and themes/inverse.css).
const pairs: [string, string, string[]][] = [
  ['light', 'grey-1200', ['grey-0', 'grey-10', 'grey-15']],
  ['light variant', 'grey-800', ['grey-0', 'grey-10', 'grey-15']],
  ['light muted', 'grey-700', ['grey-0', 'grey-10', 'grey-15']],
  ['dark variant', 'grey-300', ['grey-1200', 'grey-1100', 'grey-1000']],
  ['dark muted', 'grey-600', ['grey-1200', 'grey-1100', 'grey-1000']],
  ['light accent', 'blue-700', ['grey-0', 'grey-10', 'grey-15']],
  ['dark accent', 'blue-500', ['grey-1200', 'grey-1100']],
];

// Labels on an accent fill (badges).
const onAccent: [string, string, string][] = [
  ['light', 'grey-0', 'blue-700'],
  ['dark', 'grey-1200', 'blue-500'],
];

describe('text contrast (WCAG AA, 4.5:1)', () => {
  it.each(pairs)('%s text on its surfaces', (_name, text, surfaces) => {
    for (const surface of surfaces) {
      expect(contrast(hex(text), hex(surface)), `${text} on ${surface}`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it.each(onAccent)('%s theme label on the accent fill', (_name, text, fill) => {
    expect(contrast(hex(text), hex(fill))).toBeGreaterThanOrEqual(4.5);
  });
});
