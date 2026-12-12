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
      // The target may not exist yet: pages load on demand. Look on the next
      // frame, then watch the DOM for it for a few seconds.
      const id = decodeURIComponent(hash.slice(1));
      const find = () => document.getElementById(id);
      let observer: MutationObserver | undefined;
      let timeout: number | undefined;
      const frame = requestAnimationFrame(() => {
        const target = find();
        if (target) {
          target.scrollIntoView();
          return;
        }
        window.scrollTo(0, 0);
        observer = new MutationObserver(() => {
          const late = find();
          if (!late) return;
          late.scrollIntoView();
          observer?.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        timeout = window.setTimeout(() => observer?.disconnect(), 5000);
      });
      return () => {
        cancelAnimationFrame(frame);
        observer?.disconnect();
        window.clearTimeout(timeout);
      };
    }

    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType, preserveScroll]);

  return null;
}
