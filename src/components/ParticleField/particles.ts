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
  /** Per-particle phase, used for a gentle twinkle so neighbours differ. */
  seed: number;
  /**
   * How strongly the pointer holds this particle's attention, 0–1. Eases in
   * and out over time, so needles turn smoothly rather than snapping.
   */
  focus: number;
};

export type Bounds = { width: number; height: number };

/** Pointer position in CSS px relative to the canvas, or null when it is away. */
export type Pointer = { x: number; y: number } | null;

/** Particles within this distance of the pointer turn to face it. */
export const INFLUENCE_RADIUS = 260;
/** A soft outward push, so the field parts around the cursor without forming a ring. */
const PUSH = 420;
/** How quickly focus follows the pointer (per second). */
const FOCUS_RATE = 6;

/** One particle per this many square CSS pixels, so density is constant across screens. */
export const AREA_PER_PARTICLE = 5_000;
export const MAX_PARTICLES = 340;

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
    focus: 0,
  }));
}

/**
 * Divergence-free ("curl") flow field: velocity is the rotated gradient of a
 * smooth stream function ψ built from sines, v = (∂ψ/∂y, −∂ψ/∂x). Because it
 * has no sources or sinks, particles never bunch up into streams, so the
 * field stays evenly spread however long the page is open.
 * Returns a velocity in px/s.
 */
export function flowVelocity(x: number, y: number, t: number): [number, number] {
  const a = 0.0023;
  const b = 0.0031;
  const c = 0.0011;
  const p1 = a * x + t * 0.07;
  const p2 = b * y - t * 0.05;
  const p3 = c * (x + y) + t * 0.03;
  // ψ = sin(p1)·cos(p2)/a + 0.8·sin(p3)/c, scaled so each term moves at a similar speed.
  const dPsiDx = Math.cos(p1) * Math.cos(p2) + 0.8 * Math.cos(p3);
  const dPsiDy = (-Math.sin(p1) * Math.sin(p2) * b) / a + 0.8 * Math.cos(p3);
  return [dPsiDy * FLOW_SPEED, -dPsiDx * FLOW_SPEED];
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
export function stepParticles(
  particles: Particle[],
  dt: number,
  t: number,
  bounds: Bounds,
  pointer: Pointer = null,
): void {
  const ease = 1 - Math.exp(-DAMPING * dt);
  const focusEase = 1 - Math.exp(-FOCUS_RATE * dt);
  for (const p of particles) {
    const target = pointer ? influence(p, pointer) : 0;
    p.focus += (target - p.focus) * focusEase;
    if (pointer) applyRepel(p, pointer, dt);
    const [targetVx, targetVy] = flowVelocity(p.x, p.y, t);
    p.vx += (targetVx - p.vx) * ease;
    p.vy += (targetVy - p.vy) * ease;
    p.x = wrap(p.x + p.vx * dt, bounds.width, 8);
    p.y = wrap(p.y + p.vy * dt, bounds.height, 8);
  }
}

/** Pointer influence on a particle: 1 at the pointer, easing to 0 at INFLUENCE_RADIUS. */
export function influence(p: Pick<Particle, 'x' | 'y'>, pointer: NonNullable<Pointer>): number {
  const distance = Math.hypot(pointer.x - p.x, pointer.y - p.y);
  if (distance >= INFLUENCE_RADIUS) return 0;
  const t = 1 - distance / INFLUENCE_RADIUS;
  return t * t * (3 - 2 * t); // smoothstep
}

/**
 * The pointer as a gentle magnet: particles in range are nudged straight
 * away from it, with the force fading smoothly to zero at the edge. It is
 * weak next to the flow, so particles drift on through rather than piling up.
 */
export function applyRepel(p: Particle, pointer: NonNullable<Pointer>, dt: number): void {
  const dx = p.x - pointer.x;
  const dy = p.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= INFLUENCE_RADIUS || distance < 0.001) return;
  const force = PUSH * influence(p, pointer);
  p.vx += (dx / distance) * force * dt;
  p.vy += (dy / distance) * force * dt;
}
