import { useEffect, type RefObject } from 'react';

/**
 * Writes the element's scroll progress to a CSS custom property on it
 * (`--scroll-progress` by default), for scroll-linked effects done in CSS.
 *
 * Progress is 0 when the element's top edge reaches the bottom of the
 * viewport and 1 when its bottom edge leaves the top, clamped to [0, 1].
 * It is written straight to the element's style, so scrolling never
 * re-renders React. Updates run at most once per frame and only while the
 * element is near the screen.
 *
 * With reduced motion, or without IntersectionObserver, progress is pinned
 * to `restingValue`, so effects show their settled state.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  { property = '--scroll-progress', restingValue = 1 } = {},
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const set = (value: number) => element.style.setProperty(property, value.toFixed(4));
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (typeof IntersectionObserver === 'undefined') {
      set(restingValue);
      return;
    }

    let frame = 0;
    let visible = false;

    const measure = () => {
      frame = 0;
      if (reducedMotion?.matches) {
        set(restingValue);
        return;
      }
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const progress = (viewport - rect.top) / (viewport + rect.height);
      set(Math.min(1, Math.max(0, progress)));
    };
    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(measure);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true;
        if (visible) schedule();
      },
      { rootMargin: '25% 0px' },
    );

    measure();
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedMotion?.addEventListener?.('change', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion?.removeEventListener?.('change', measure);
    };
  }, [ref, property, restingValue]);
}
