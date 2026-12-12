import { Outlet } from 'react-router';
import { useScrolled } from '@/hooks/useScrolled';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { NavBar } from './NavBar';
import { ScrollToTop } from './ScrollToTop';
import styles from './AppLayout.module.css';

/**
 * Shell shared by every page: skip link, header, <main> and footer.
 * Pages render inside <main id="main"> through the router <Outlet>.
 */
export function AppLayout() {
  const scrolled = useScrolled();

  return (
    <div className={styles.shell}>
      <ScrollToTop />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={styles.header} data-scrolled={scrolled || undefined}>
        <NavBar />
      </header>
      <AnnouncementBar />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
