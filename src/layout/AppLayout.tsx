import { Outlet } from 'react-router';
import { site } from '@/config/site';
import { useScrolled } from '@/hooks/useScrolled';
import { AnnouncementBar } from './AnnouncementBar';
import { NavBar } from './NavBar';
import styles from './AppLayout.module.css';

/**
 * Shell shared by every page: skip link, header, <main> and footer.
 * Pages render inside <main id="main"> through the router <Outlet>.
 */
export function AppLayout() {
  const scrolled = useScrolled();

  return (
    <div className={styles.shell}>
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
      <footer className={styles.footer}>
        <div className="container">
          <p className="t-sm t-muted">
            © {new Date().getFullYear()} {site.name}
          </p>
        </div>
      </footer>
    </div>
  );
}
