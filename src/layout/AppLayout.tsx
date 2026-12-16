import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { InstallDialogProvider } from '@/components/InstallDialog';
import { useScrolled } from '@/hooks/useScrolled';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { NavBar } from './NavBar';
import { PageError } from './PageError';
import { PageLoading } from './PageLoading';
import { ScrollToTop } from './ScrollToTop';
import styles from './AppLayout.module.css';

/**
 * Shell shared by every page: skip link, header, <main> and footer.
 * Pages render inside <main id="main"> through the router <Outlet>.
 */
export function AppLayout() {
  const scrolled = useScrolled(24);
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <InstallDialogProvider>
      <div className={styles.shell}>
        <ScrollToTop />
        <a className="skip-link no-print" href="#main">
          Skip to content
        </a>
        <header className={`${styles.header} no-print`} data-scrolled={scrolled || undefined}>
          <NavBar />
        </header>
        {!isHome && (
          <div className={styles.announcementInline}>
            <AnnouncementBar variant="pill" />
          </div>
        )}
        <main
          id="main"
          tabIndex={-1}
          className={`${styles.main} ${!isHome ? styles.mainInner : ''}`}
        >
          {/* Pages load on demand; the header and footer stay put meanwhile. */}
          {/* Keyed by path: a page that failed is replaced as soon as you navigate. */}
          <ErrorBoundary
            key={pathname}
            fallback={(error, reset) => <PageError error={error} onRetry={reset} />}
            onError={(error) => console.error('Page failed to render:', error)}
          >
            <Suspense fallback={<PageLoading />}>
              {/* Keyed by path: each new page fades in; #hash changes do not. */}
              <div key={pathname} className={styles.page}>
                <Outlet />
              </div>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </InstallDialogProvider>
  );
}
