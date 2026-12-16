import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * Takes the visitor to the "Free for good" download section on the home page.
 * On the home page it scrolls straight there (and records #download in the
 * URL); from any other page it navigates, and ScrollToTop does the scrolling
 * once the home page is in place.
 */
export function useGoToDownload(): () => void {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return useCallback(() => {
    const target = document.getElementById('download');
    if (pathname === '/' && target) {
      void navigate(
        { pathname: '/', hash: '#download' },
        { replace: true, preventScrollReset: true, state: { preserveScroll: true } },
      );
      target.scrollIntoView({ behavior: 'smooth' });
      target.focus({ preventScroll: true });
    } else {
      void navigate('/#download');
    }
  }, [pathname, navigate]);
}
