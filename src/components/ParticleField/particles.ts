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
};

export type Bounds = { width: number; height: number };

/** Pointer position in CSS px relative to the canvas, or null when it is away. */
export type Pointer = { x: number; y: number } | null;

/** Particles within this distance of the pointer feel its pull. */
export const GRAVITY_RADIUS = 320;
/** Inside this distance the pull turns into a push, so particles ring the cursor. */
export const CORE_RADIUS = 56;
const PULL = 1_500;
const PUSH = 2_400;
/** Sideways component that turns the pull into an orbit. */
const SWIRL = 0.55;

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
  for (const p of particles) {
    if (pointer) applyGravity(p, pointer, dt);
    const [targetVx, targetVy] = flowVelocity(p.x, p.y, t);
    p.vx += (targetVx - p.vx) * ease;
    p.vy += (targetVy - p.vy) * ease;
    p.x = wrap(p.x + p.vx * dt, bounds.width, 8);
    p.y = wrap(p.y + p.vy * dt, bounds.height, 8);
  }
}

/**
 * The pointer as a small gravity well: particles in range accelerate toward
 * it with a sideways swirl (so they orbit rather than collapse), and are
 * pushed back out of the core. Force fades to zero at the edge of the range.
 */
export function applyGravity(p: Particle, pointer: NonNullable<Pointer>, dt: number): void {
  const dx = pointer.x - p.x;
  const dy = pointer.y - p.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= GRAVITY_RADIUS || distance < 0.001) return;

  const nx = dx / distance;
  const ny = dy / distance;
  const falloff = 1 - distance / GRAVITY_RADIUS;
  const force =
    distance > CORE_RADIUS ? PULL * falloff * falloff : -PUSH * (1 - distance / CORE_RADIUS);

  p.vx += (nx - ny * SWIRL) * force * dt;
  p.vy += (ny + nx * SWIRL) * force * dt;
}
