import { describe, expect, it } from 'vitest';
import {
  MAX_PARTICLES,
  createParticles,
  flowAngle,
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
    expect(particleCount({ width: 700, height: 100 })).toBe(10);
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

  it('has a continuous flow field', () => {
    const a = flowAngle(400, 300, 2);
    const b = flowAngle(401, 300, 2);
    expect(Math.abs(a - b)).toBeLessThan(0.01);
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
