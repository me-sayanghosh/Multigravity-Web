import { describe, expect, it } from 'vitest';
import grid from '@/styles/tokens/grid.css?raw';
import motion from '@/styles/tokens/motion.css?raw';
import outline from '@/styles/tokens/outline.css?raw';
import palette from '@/styles/tokens/palette.css?raw';
import semantic from '@/styles/tokens/semantic.css?raw';
import shape from '@/styles/tokens/shape.css?raw';
import spacing from '@/styles/tokens/spacing.css?raw';
import typography from '@/styles/tokens/typography.css?raw';
import inverse from '@/styles/themes/inverse.css?raw';
import entry from '@/styles/index.css?raw';
import {
  gridTokens,
  motionTokens,
  outlineTokens,
  paletteTokens,
  semanticTokens,
  shapeTokens,
  spacingTokens,
  typographyTokens,
} from '@/styles/tokenManifest';

/** Names of every custom property declared in a CSS source string. */
function declaredProps(css: string): Set<string> {
  return new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1] as string));
}

const cases = [
  ['palette.css', palette, paletteTokens],
  ['semantic.css', semantic, semanticTokens],
  ['outline.css', outline, outlineTokens],
  ['typography.css', typography, typographyTokens],
  ['spacing.css', spacing, spacingTokens],
  ['shape.css', shape, shapeTokens],
  ['motion.css', motion, motionTokens],
  ['grid.css', grid, gridTokens],
] as const;

describe('design tokens', () => {
  it.each(cases)('%s defines every token in the manifest', (_file, css, tokens) => {
    const declared = declaredProps(css);
    const missing = tokens.filter((token) => !declared.has(token));
    expect(missing).toEqual([]);
  });

  it('the inverse theme only remaps tokens that exist on :root', () => {
    const rootTokens = new Set(
      [palette, semantic, outline].flatMap((css) => [...declaredProps(css)]),
    );
    const unknown = [...declaredProps(inverse)].filter((token) => !rootTokens.has(token));
    expect(unknown).toEqual([]);
  });

  it('every token file is imported by the style entry point', () => {
    const files = [
      'palette',
      'semantic',
      'outline',
      'typography',
      'spacing',
      'shape',
      'motion',
      'grid',
    ];
    for (const file of files) {
      expect(entry).toContain(`./tokens/${file}.css`);
    }
  });
});
