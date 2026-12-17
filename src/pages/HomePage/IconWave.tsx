import { useEffect, useRef } from 'react';
import { Icon, type IconName } from '@/components/Icon';
import styles from './IconWave.module.css';

/** Tools along the wave, left to right. */
const tools: IconName[] = [
  'check-circle',
  'cube',
  'terminal',
  'merge',
  'commit',
  'code',
  'nodes',
  'copy',
  'command',
  'sparkle',
  'lock',
  'search',
  'folder',
  'enter',
  'wand',
  'branch',
  'shield',
  'play',
];

/** Twice round, so the row is wider than the screen and can loop unseen. */
const chips = [...tools, ...tools];

/** How far the row drifts by itself, in px per second. */
const DRIFT = 22;
/** How far it moves for each px scrolled. */
const SCROLL = 0.45;
/** How quickly it catches up with the scroll, per second. */
const CATCH_UP = 7;

/** Puts every chip in its place on the wave, with the row moved left by `offset` px. */
function place(row: HTMLElement, offset: number) {
  const items = Array.from(row.children) as HTMLElement[];
  const size = items[0]?.offsetWidth ?? 0;
  const width = row.clientWidth;
  if (!size || !width) return;

  // Chips nearly touch; on a very wide screen they spread out to fill it.
  const gap = Math.max(size * 1.09, (width + size) / (items.length - 1));
  const loop = gap * items.length;
  const wavelength = Math.max(width, size * 13);
  const height = size * 0.42;

  items.forEach((item, index) => {
    const along = (((index * gap - offset) % loop) + loop) % loop;
    const x = along - size;
    const y = -height * Math.cos(2 * Math.PI * ((x + size / 2) / wavelength - 0.24));
    item.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  });
}

/**
 * A row of tool chips riding a wave across the full width of the page, between
 * the showcase and the intro. It drifts slowly to the left while on screen, and
 * scrolling carries it along: further left going down, back right going up.
 * With reduced motion it stands still. Purely decorative.
 */
export function IconWave() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    let frame = 0;
    let visible = false;
    let last = 0;
    let drift = 0;
    let scroll = window.scrollY;
    const draw = () => place(row, drift + scroll * SCROLL);

    const step = (now: number) => {
      // After a pause, carry on from the same place instead of jumping ahead.
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      drift += DRIFT * seconds;
      scroll += (window.scrollY - scroll) * (1 - Math.exp(-CATCH_UP * seconds));
      draw();
      frame = requestAnimationFrame(step);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion?.matches) place(row, 0);
      else if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      } else draw();
    };

    update();
    window.addEventListener('resize', update);
    reducedMotion?.addEventListener?.('change', update);
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry?.isIntersecting ?? false;
          if (visible) scroll = window.scrollY;
          update();
        },
        { rootMargin: '10% 0px' },
      );
      observer.observe(row);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', update);
      reducedMotion?.removeEventListener?.('change', update);
    };
  }, []);

  return (
    <div ref={ref} className={`no-print ${styles.wave}`} aria-hidden="true">
      {chips.map((name, index) => (
        <span key={index} className={styles.chip}>
          <Icon name={name} strokeWidth={1.5} />
        </span>
      ))}
    </div>
  );
}
