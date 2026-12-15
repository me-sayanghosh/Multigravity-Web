import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { DownloadCta } from '@/components/DownloadCta';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { isExternal, isNavGroup, mainNav, type NavLink as NavLinkItem } from '@/config/navigation';
import { site } from '@/config/site';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { usePlatform } from '@/hooks/usePlatform';
import { useScrollLock } from '@/hooks/useScrollLock';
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
  const rootRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { os } = usePlatform();

  // While the drawer is open, keep keyboard focus in the header + drawer and
  // stop the page behind it from scrolling.
  useFocusTrap(rootRef, menuOpen);
  useScrollLock(menuOpen);

  // Esc closes the mobile menu and hands focus back to its button (a click does not
  // focus buttons in Safari, so focus would otherwise fall to the page body).
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpenOn(null);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div ref={rootRef} className={styles.bar} data-menu-open={menuOpen || undefined}>
      <div className={styles.bezel} aria-hidden="true">
        <NotchCorner className={`${styles.bezelCorner} ${styles.bezelLeft}`} />
        <NotchCorner side="right" className={`${styles.bezelCorner} ${styles.bezelRight}`} />
      </div>

      <div className={styles.notch} data-theme="inverse">
        <NotchCorner side="right" className={`${styles.ear} ${styles.earLeft}`} />
        <NotchCorner className={`${styles.ear} ${styles.earRight}`} />
        <div className={styles.inner}>
          <Link to="/" className={styles.brand} aria-label={`${site.name} home`}>
            <Logo label="" size={21} className={styles.logo} />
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
              <Icon name="github" size={19} />
              <span className="visually-hidden">GitHub (opens in a new tab)</span>
            </a>
            <DownloadCta os={os} size="sm" compact />
            <button
              type="button"
              ref={menuButtonRef}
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
      </div>

      <MobileNav id={drawerId} open={menuOpen} onNavigate={() => setMenuOpenOn(null)} />
    </div>
  );
}

function NotchCorner({
  className,
  side = 'left',
}: {
  className?: string;
  /** "left" fills top-left (for viewport top-left corner and notch right shoulder); "right" fills top-right. */
  side?: 'left' | 'right';
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={
          side === 'left'
            ? 'M0 0H24C10.745 0 0 10.745 0 24V0Z'
            : 'M24 0H0C13.255 0 24 10.745 24 24V0Z'
        }
        fill="currentColor"
      />
    </svg>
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
