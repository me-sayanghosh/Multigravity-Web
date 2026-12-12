import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useScrolled } from '@/hooks/useScrolled';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { NavBar } from './NavBar';
import { PageLoading } from './PageLoading';
import { ScrollToTop } from './ScrollToTop';
import styles from './AppLayout.module.css';

/**
 * Shell shared by every page: skip link, header, <main> and footer.
 * Pages render inside <main id="main"> through the router <Outlet>.
 */
export function AppLayout() {
  const scrolled = useScrolled();
  const { pathname } = useLocation();

  return (
    <div className={styles.shell}>
      <ScrollToTop />
      <a className="skip-link no-print" href="#main">
        Skip to content
      </a>
      <header className={`${styles.header} no-print`} data-scrolled={scrolled || undefined}>
        <NavBar />
      </header>
      <AnnouncementBar />
      <main id="main" tabIndex={-1} className={styles.main}>
        {/* Pages load on demand; the header and footer stay put meanwhile. */}
        <Suspense fallback={<PageLoading />}>
          {/* Keyed by path: each new page fades in; #hash changes do not. */}
          <div key={pathname} className={styles.page}>
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
