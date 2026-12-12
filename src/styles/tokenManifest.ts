/**
 * The list of design tokens the site relies on, grouped by file.
 * The /_tokens preview page renders from this list, and a unit test checks
 * that every name here is actually defined in the matching CSS file.
 */
export const paletteTokens = [
  'grey-0',
  'grey-10',
  'grey-15',
  'grey-20',
  'grey-50',
  'grey-100',
  'grey-200',
  'grey-300',
  'grey-400',
  'grey-600',
  'grey-700',
  'grey-800',
  'grey-900',
  'grey-1000',
  'grey-1100',
  'grey-1200',
  'blue-500',
  'blue-600',
  'blue-700',
  'spectrum-blue',
  'spectrum-violet',
  'spectrum-pink',
  'spectrum-orange',
  'spectrum-green',
  'brand-sky',
  'brand-indigo',
  'brand-mint',
  'brand-amber',
  'brand-rose',
  'brand-navy',
  'brand-slate',
].map((name) => `--palette-${name}`);

export const semanticTokens = [
  '--theme-surface',
  '--theme-on-surface',
  '--theme-on-surface-variant',
  '--theme-on-surface-muted',
  '--theme-surface-container',
  '--theme-surface-container-high',
  '--theme-surface-container-higher',
  '--theme-surface-container-highest',
  '--theme-inverse-surface',
  '--theme-inverse-on-surface',
  '--theme-accent',
  '--theme-focus-ring',
];

export const outlineTokens = [
  '--theme-outline',
  '--theme-outline-variant',
  '--theme-outline-strong',
  '--theme-inverse-outline',
  '--theme-inverse-outline-variant',
];

export const typeSteps = [
  'landing',
  '6xl',
  '5xl',
  '4xl',
  '3xl',
  '2xl',
  'xl',
  'lg',
  'md',
  'base',
  'sm',
  'xs',
] as const;

export const typographyTokens = typeSteps.flatMap((step) => [
  `--${step}-size`,
  `--${step}-line-height`,
  `--${step}-letter-spacing`,
]);

export const spacingTokens = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
].map((step) => `--space-${step}`);

export const shapeTokens = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'rounded'].map(
  (step) => `--shape-corner-${step}`,
);

export const motionTokens = [
  '--ease-out-cubic',
  '--ease-out-expo',
  '--ease-standard',
  '--duration-fast',
  '--duration-normal',
  '--duration-slow',
];

export const gridTokens = ['--grid-columns', '--grid-gutter', '--page-margin', '--nav-height'];
