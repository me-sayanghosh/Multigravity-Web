import { describe, expect, it } from 'vitest';
import {
  INFLUENCE_RADIUS,
  MAX_PARTICLES,
  applyRepel,
  influence,
  createParticles,
  flowVelocity,
  particleCount,
  stepParticles,
} from './particles';

/** Deterministic PRNG (mulberry32) so tests are repeatable. */
function seeded(seed = 1) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bounds = { width: 1200, height: 800 };

describe('particles', () => {
  it('scales the count with area and caps it', () => {
    expect(particleCount({ width: 500, height: 100 })).toBe(10);
    expect(particleCount({ width: 10_000, height: 10_000 })).toBe(MAX_PARTICLES);
  });

  it('creates particles inside the bounds with valid colours', () => {
    const particles = createParticles(bounds, 5, seeded());
    expect(particles.length).toBe(particleCount(bounds));
    for (const p of particles) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(bounds.width);
      expect(p.color).toBeGreaterThanOrEqual(0);
      expect(p.color).toBeLessThan(5);
    }
  });

  it('has a smooth flow field', () => {
    const [ax, ay] = flowVelocity(400, 300, 2);
    const [bx, by] = flowVelocity(401, 300, 2);
    expect(Math.hypot(ax - bx, ay - by)).toBeLessThan(0.1);
  });

  it('has a divergence-free flow field, so particles never bunch up', () => {
    const h = 0.01;
    for (const [x, y, t] of [
      [100, 200, 0],
      [640, 90, 3],
      [1100, 700, 12],
    ] as const) {
      const divergence =
        (flowVelocity(x + h, y, t)[0] - flowVelocity(x - h, y, t)[0]) / (2 * h) +
        (flowVelocity(x, y + h, t)[1] - flowVelocity(x, y - h, t)[1]) / (2 * h);
      expect(Math.abs(divergence)).toBeLessThan(1e-6);
    }
  });

  it('moves particles and keeps them near the bounds', () => {
    const particles = createParticles(bounds, 5, seeded(7));
    const before = particles.map((p) => [p.x, p.y]);
    for (let i = 0; i < 600; i += 1) stepParticles(particles, 1 / 60, i / 60, bounds);
    expect(particles.some((p, i) => p.x !== before[i]![0] || p.y !== before[i]![1])).toBe(true);
    for (const p of particles) {
      expect(p.x).toBeGreaterThanOrEqual(-8);
      expect(p.x).toBeLessThan(bounds.width + 8);
      expect(p.y).toBeGreaterThanOrEqual(-8);
      expect(p.y).toBeLessThan(bounds.height + 8);
    }
  });
});

describe('pointer', () => {
  const at = (x: number, y: number) => ({
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 1,
    color: 0,
    alpha: 1,
    seed: 0,
    focus: 0,
  });
  const pointer = { x: 0, y: 0 };

  it('has full influence at the pointer, fading to none at the edge', () => {
    expect(influence(at(0, 0), pointer)).toBe(1);
    expect(influence(at(INFLUENCE_RADIUS / 2, 0), pointer)).toBeCloseTo(0.5);
    expect(influence(at(INFLUENCE_RADIUS, 0), pointer)).toBe(0);
  });

  it('pushes particles in range straight away from the pointer', () => {
    const p = at(120, 0);
    applyRepel(p, pointer, 1 / 60);
    expect(p.vx).toBeGreaterThan(0);
    expect(p.vy).toBe(0);
  });

  it('ignores particles out of range', () => {
    const p = at(INFLUENCE_RADIUS + 1, 0);
    applyRepel(p, pointer, 1 / 60);
    expect(p.vx).toBe(0);
    expect(p.vy).toBe(0);
  });

  it('eases focus in near the pointer and back out when it leaves', () => {
    const particles = [at(40, 0)];
    for (let i = 0; i < 30; i += 1) stepParticles(particles, 1 / 60, i / 60, bounds, pointer);
    const focused = particles[0]!.focus;
    expect(focused).toBeGreaterThan(0.5);
    for (let i = 0; i < 60; i += 1) stepParticles(particles, 1 / 60, i / 60, bounds, null);
    expect(particles[0]!.focus).toBeLessThan(focused * 0.1);
  });
});
