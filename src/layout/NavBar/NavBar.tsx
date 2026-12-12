import { useEffect, useId, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { isExternal, isNavGroup, mainNav, type NavLink as NavLinkItem } from '@/config/navigation';
import { site } from '@/config/site';
import styles from './NavBar.module.css';
import { MobileNav } from './MobileNav';
import { NavDropdown } from './NavDropdown';

/** Top navigation: logo, primary links, and the GitHub and Download actions. */
export function NavBar() {
  const { pathname } = useLocation();
  // Same pattern as the dropdowns: the menu belongs to the page it was opened
  // on, so following any link closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;
  const drawerId = `mobile-nav-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Esc closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpenOn(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div className={styles.bar} data-menu-open={menuOpen || undefined}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label={`${site.name} home`}>
          <Logo label="" size={22} />
        </Link>

        <nav aria-label="Main" className={styles.nav}>
          <ul role="list" className={styles.links}>
            {mainNav.map((item) =>
              isNavGroup(item) ? (
                <NavDropdown key={item.label} group={item} />
              ) : (
                <li key={item.label}>
                  <TopLink link={item} />
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className={styles.actions}>
          <a
            href={site.links.github}
            className={styles.iconLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="github" size={20} />
            <span className="visually-hidden">GitHub (opens in a new tab)</span>
          </a>
          <Button href="/download" size="sm" iconEnd={<Icon name="download" />}>
            Download
          </Button>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls={drawerId}
            onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
            <span className="visually-hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      <MobileNav id={drawerId} open={menuOpen} onNavigate={() => setMenuOpenOn(null)} />
    </div>
  );
}

function TopLink({ link }: { link: NavLinkItem }) {
  if (isExternal(link.href)) {
    return (
      <a href={link.href} className={styles.link} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>
    );
  }
  return (
    <NavLink to={link.href} className={styles.link}>
      {link.label}
    </NavLink>
  );
}
