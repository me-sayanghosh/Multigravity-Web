/**
 * Pure particle simulation for ParticleField: no DOM, so it can be tested
 * and stepped deterministically.
 */
export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Radius in CSS px. */
  radius: number;
  /** Index into the colour list. */
  color: number;
  alpha: number;
  /** Per-particle phase so neighbours do not move in lockstep. */
  seed: number;
};

export type Bounds = { width: number; height: number };

/** One particle per this many square CSS pixels, so density is constant across screens. */
export const AREA_PER_PARTICLE = 7_000;
export const MAX_PARTICLES = 260;

/** Drift speed through the flow field, px per second. */
const FLOW_SPEED = 14;
/** How quickly velocity eases back toward the flow (per second). */
const DAMPING = 1.6;

export function particleCount({ width, height }: Bounds): number {
  return Math.min(MAX_PARTICLES, Math.round((width * height) / AREA_PER_PARTICLE));
}

export function createParticles(
  bounds: Bounds,
  colorCount: number,
  random: () => number = Math.random,
): Particle[] {
  return Array.from({ length: particleCount(bounds) }, () => ({
    x: random() * bounds.width,
    y: random() * bounds.height,
    vx: 0,
    vy: 0,
    radius: 0.8 + random() * 1.6,
    color: Math.floor(random() * colorCount),
    alpha: 0.35 + random() * 0.55,
    seed: random() * Math.PI * 2,
  }));
}

/**
 * Smooth pseudo-noise flow field: a direction (radians) for any point and
 * time. Sums of sines are cheap, continuous and good enough for drifting dust.
 */
export function flowAngle(x: number, y: number, t: number, seed = 0): number {
  return (
    Math.sin(x * 0.0021 + t * 0.07 + seed * 0.2) * 1.7 +
    Math.cos(y * 0.0027 - t * 0.05) * 1.3 +
    Math.sin((x + y) * 0.0009 + t * 0.03) * 0.9
  );
}

/** Wraps a coordinate into [−margin, size + margin). */
function wrap(value: number, size: number, margin: number): number {
  const span = size + margin * 2;
  return ((((value + margin) % span) + span) % span) - margin;
}

/**
 * Advances every particle by `dt` seconds at time `t` (seconds). Velocity
 * eases toward the flow field, so extra forces added later decay smoothly.
 */
export function stepParticles(particles: Particle[], dt: number, t: number, bounds: Bounds): void {
  const ease = 1 - Math.exp(-DAMPING * dt);
  for (const p of particles) {
    const angle = flowAngle(p.x, p.y, t, p.seed);
    const targetVx = Math.cos(angle) * FLOW_SPEED;
    const targetVy = Math.sin(angle) * FLOW_SPEED;
    p.vx += (targetVx - p.vx) * ease;
    p.vy += (targetVy - p.vy) * ease;
    p.x = wrap(p.x + p.vx * dt, bounds.width, 8);
    p.y = wrap(p.y + p.vy * dt, bounds.height, 8);
  }
}
