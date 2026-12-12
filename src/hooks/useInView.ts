import { useEffect, useState, type RefObject } from 'react';

export type InViewOptions = {
  /** Fraction of the element that must be visible. */
  threshold?: number;
  /** Shrinks the viewport, e.g. "0px 0px -10% 0px" triggers a little before the bottom edge. */
  rootMargin?: string;
};

/**
 * True once the element has scrolled into view, and stays true: reveal
 * effects play once. Without IntersectionObserver (old browsers, tests)
 * everything counts as in view, so content is never stuck hidden.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { threshold = 0.15, rootMargin = '0px 0px -8% 0px' }: InViewOptions = {},
): boolean {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (!element || inView || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, inView, threshold, rootMargin]);

  return inView;
}
