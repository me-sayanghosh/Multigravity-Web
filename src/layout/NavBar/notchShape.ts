/**
 * Outline of the navbar, as one SVG path, anywhere between its two states:
 *   0  a notch hanging from a thin bezel round the top of the page
 *   1  a pill floating free below the top edge
 *
 * On the way the bezel and the notch's shoulders melt into the top edge first;
 * then the notch lets go of it and its upper corners round off.
 */
export type NotchLayout = {
  /** Width of the page. */
  width: number;
  notch: { width: number; bottom: number };
  pill: { width: number; top: number; height: number };
};

/** Progress at which the notch lets go of the top edge. */
export const RELEASE = 0.4;

const BEZEL = 8;
const SCREEN_RADIUS = 22;
const SHOULDER_RADIUS = 19;
const NOTCH_RADIUS = 28;
/** Corners reach this much further than a circle's, so they ease into the sides. */
const SMOOTHING = 1.3;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

type Point = [x: number, y: number];
const at = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;

/**
 * Curve from `start` to `end` round the corner between them. Both are `smoothing`
 * times the radius away from it; the curve still passes where a circle would.
 */
function corner(start: Point, point: Point, end: Point, smoothing: number): string {
  const pull = (4 - 2.3431 / smoothing) / 3;
  const towards = (from: Point): Point => [
    mix(from[0], point[0], pull),
    mix(from[1], point[1], pull),
  ];
  return `L${at(start)}C${at(towards(start))} ${at(towards(end))} ${at(end)}`;
}

/** Where the body of the notch or pill is. A spring may push progress a little past 0 or 1. */
export function notchBody({ width, notch, pill }: NotchLayout, progress: number) {
  const bodyWidth = mix(notch.width, pill.width, progress);
  return {
    left: (width - bodyWidth) / 2,
    right: (width + bodyWidth) / 2,
    top: pill.top * Math.max(0, (progress - RELEASE) / (1 - RELEASE)),
    bottom: mix(notch.bottom, pill.top + pill.height, progress),
  };
}

export function notchPath(layout: NotchLayout, progress: number): string {
  const { left, right, top, bottom } = notchBody(layout, progress);
  const smoothing = mix(SMOOTHING, 1, clamp(progress));
  const lower =
    smoothing *
    Math.min(mix(NOTCH_RADIUS, layout.pill.height / 2, clamp(progress)), (bottom - top) / 2);

  const floor =
    corner([right, bottom - lower], [right, bottom], [right - lower, bottom], smoothing) +
    corner([left + lower, bottom], [left, bottom], [left, bottom - lower], smoothing);

  if (progress >= RELEASE) {
    const rounded = clamp((progress - RELEASE) / (1 - RELEASE));
    const upper = smoothing * Math.min(layout.pill.height, bottom - top) * 0.5 * rounded;
    return (
      `M${at([left + upper, top])}` +
      corner([right - upper, top], [right, top], [right, top + upper], smoothing) +
      floor +
      corner([left, top + upper], [left, top], [left + upper, top], smoothing) +
      'Z'
    );
  }

  // Beside the notch there must be room for a screen corner and a shoulder. On a
  // phone the notch is as wide as the page, so there is no bezel to show at all.
  const beside = Math.max(0, (layout.width - layout.notch.width) / 2);
  const fit = Math.min(1, beside / ((SCREEN_RADIUS + SHOULDER_RADIUS) * SMOOTHING));
  const attached = 1 - clamp(progress / RELEASE);
  const bezel = beside ? BEZEL * attached : 0;
  const screen = SCREEN_RADIUS * SMOOTHING * fit * attached;
  const shoulder = SHOULDER_RADIUS * SMOOTHING * fit * attached;
  const { width } = layout;
  return (
    `M0 0H${width}` +
    corner([width, bezel + screen], [width, bezel], [width - screen, bezel], SMOOTHING) +
    corner([right + shoulder, bezel], [right, bezel], [right, bezel + shoulder], SMOOTHING) +
    floor +
    corner([left, bezel + shoulder], [left, bezel], [left - shoulder, bezel], SMOOTHING) +
    corner([screen, bezel], [0, bezel], [0, bezel + screen], SMOOTHING) +
    'Z'
  );
}
