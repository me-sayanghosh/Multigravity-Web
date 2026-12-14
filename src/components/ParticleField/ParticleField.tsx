import { useEffect, useRef } from 'react';
import { createParticles, stepParticles, type Particle, type Pointer } from './particles';
import styles from './ParticleField.module.css';

/** Brand spectrum tokens, read at runtime so the palette has one source of truth. */
const COLOR_TOKENS = [
  '--palette-brand-sky',
  '--palette-brand-indigo',
  '--palette-brand-mint',
  '--palette-brand-amber',
  '--palette-brand-rose',
];

/** Longest frame step we simulate, so a stalled tab does not teleport particles. */
const MAX_DT = 1 / 20;

export type ParticleFieldProps = {
  className?: string;
};

type Size = { width: number; height: number; dpr: number };

/**
 * Decorative canvas that fills its positioned parent. Hidden from assistive
 * technology; it carries no content.
 */
export function ParticleField({ className }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const size: Size = { width: 0, height: 0, dpr: 1 };
    const computed = getComputedStyle(canvas);
    const colors = COLOR_TOKENS.map(
      (token) => computed.getPropertyValue(token).trim() || '#818cf8',
    );
    let particles: Particle[] = [];
    let pointer: Pointer = null;
    // Where the needles point while their focus fades after the pointer leaves.
    let lastPointer: NonNullable<Pointer> = { x: 0, y: 0 };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // The canvas ignores pointer events (content sits on top of it), so track
    // the pointer on the window and convert to canvas coordinates.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointer = inside ? { x, y } : null;
      if (pointer) lastPointer = pointer;
    };
    const onPointerLeave = () => {
      pointer = null;
    };

    // Match the backing store to CSS pixels × devicePixelRatio (capped at 2:
    // sharper than that costs fill rate without a visible gain).
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size.width = rect.width;
      size.height = rect.height;
      size.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * size.dpr);
      canvas.height = Math.round(rect.height * size.dpr);
      context.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      // Reseed on resize so density stays even; cheap at these counts.
      particles = createParticles(size, colors.length);
      // A still field is redrawn here; a moving one redraws on its next frame.
      if (reducedMotion.matches) draw(0);
    };

    // Each particle is a short dash pointing along its velocity, so the field
    // reads as streaks of motion. Near the pointer the dashes turn like compass
    // needles to point at it, growing longer and brighter as they do.
    const draw = (time: number) => {
      context.clearRect(0, 0, size.width, size.height);
      context.lineCap = 'round';
      for (const p of particles) {
        const speed = Math.hypot(p.vx, p.vy);
        // At rest (reduced motion, first frame) fall back to the seed angle.
        let ux = speed > 0.01 ? p.vx / speed : Math.cos(p.seed);
        let uy = speed > 0.01 ? p.vy / speed : Math.sin(p.seed);
        if (p.focus > 0.001) {
          const dx = lastPointer.x - p.x;
          const dy = lastPointer.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          // Needles have no head, so take whichever of ±radial is nearer
          // the current heading: they swing the short way round.
          const sign = ux * dx + uy * dy >= 0 ? 1 : -1;
          ux += ((sign * dx) / d - ux) * p.focus;
          uy += ((sign * dy) / d - uy) * p.focus;
          const length = Math.hypot(ux, uy) || 1;
          ux /= length;
          uy /= length;
        }
        const half = p.radius * (1.4 + Math.min(speed / 40, 2.2) + p.focus * 3);
        const twinkle = 0.75 + 0.25 * Math.sin(time * 1.3 + p.seed);
        context.globalAlpha = Math.min(1, p.alpha * twinkle + p.focus * 0.35);
        context.strokeStyle = colors[p.color] ?? colors[0]!;
        context.lineWidth = Math.max(1, p.radius * (0.9 + p.focus * 0.4));
        context.beginPath();
        context.moveTo(p.x - ux * half, p.y - uy * half);
        context.lineTo(p.x + ux * half, p.y + uy * half);
        context.stroke();
      }
      context.globalAlpha = 1;
    };

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;
      stepParticles(particles, dt, now / 1000, size, pointer);
      draw(now / 1000);
      frame = requestAnimationFrame(tick);
    };

    // Animate only while the canvas is on screen, the tab is visible and the
    // visitor has not asked for reduced motion (then the field is a still image).
    let onScreen = true;
    const update = () => {
      const shouldRun = onScreen && !document.hidden && !reducedMotion.matches;
      if (shouldRun && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (reducedMotion.matches) {
        pointer = null;
        draw(0);
      }
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      update();
    });

    resize();
    update();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener('visibilitychange', update);
    reducedMotion.addEventListener('change', update);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', update);
      reducedMotion.removeEventListener('change', update);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={[styles.canvas, 'no-print', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    />
  );
}
