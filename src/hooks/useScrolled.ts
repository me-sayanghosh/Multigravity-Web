import { useEffect, useState } from 'react';

/**
 * True once the page has scrolled past `threshold` px. Updates at most once
 * per animation frame and only re-renders when the value flips.
 */
export function useScrolled(threshold = 4): boolean {
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > threshold,
  );

  useEffect(() => {
    let frame = 0;
    // A flag, not the frame id, guards re-entry: the id is assigned after
    // requestAnimationFrame returns, which can be after the callback ran.
    let ticking = false;
    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [threshold]);

  return scrolled;
}
