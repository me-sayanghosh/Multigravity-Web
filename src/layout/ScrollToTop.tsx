import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Scroll handling on client-side navigation:
 *   - a link with a #hash scrolls to that element
 *   - any other new page starts at the top
 *   - Back/Forward (POP) is left alone so the browser can restore the position
 *   - navigations with state { preserveScroll: true } (e.g. syncing a tab to
 *     the hash) do not scroll at all
 */
export function ScrollToTop() {
  const { pathname, hash, state } = useLocation();
  const preserveScroll = (state as { preserveScroll?: boolean } | null)?.preserveScroll === true;
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === 'POP' || preserveScroll) return;

    if (hash) {
      // Wait a frame so the new page has rendered the target.
      const frame = requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      });
      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType, preserveScroll]);

  return null;
}
