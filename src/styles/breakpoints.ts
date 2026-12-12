/**
 * Breakpoints in px. These mirror the max-width media queries used in the CSS
 * token files (1024 = tablet, 767 = mobile, 425 = small mobile).
 * CSS cannot read these at build time, so keep both in sync.
 */
export const breakpoints = {
  xxs: 360,
  xs: 425,
  sm: 767,
  md: 1024,
  lg: 1440,
  xl: 1600,
  xxl: 1920,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/** Media query that matches viewports at or below the given breakpoint. */
export function maxWidth(bp: Breakpoint): string {
  return `(max-width: ${breakpoints[bp]}px)`;
}

/** Media query that matches viewports above the given breakpoint. */
export function minWidth(bp: Breakpoint): string {
  return `(min-width: ${breakpoints[bp] + 1}px)`;
}
