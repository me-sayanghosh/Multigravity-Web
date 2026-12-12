import { useEffect, useRef } from 'react';
import styles from './ParticleField.module.css';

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
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={[styles.canvas, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    />
  );
}
