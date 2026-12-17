import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { DownloadCta } from '@/components/DownloadCta';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { isExternal, isNavGroup, mainNav, type NavLink as NavLinkItem } from '@/config/navigation';
import { site } from '@/config/site';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePlatform } from '@/hooks/usePlatform';
import { useScrolled } from '@/hooks/useScrolled';
import { useScrollLock } from '@/hooks/useScrollLock';
import styles from './NavBar.module.css';
import { MobileNav } from './MobileNav';
import { NavDropdown } from './NavDropdown';
import { useNotchMorph } from './useNotchMorph';

/**
 * Top navigation: logo, primary links and the Download action. At the top of a
 * page it is a notch in the screen's bezel; once the page scrolls, it lets go
 * and floats as a pill. An open mobile menu docks it again. On a phone it is
 * instead a plain, light bar.
 */
export function NavBar() {
  const { pathname } = useLocation();
  // Same pattern as the dropdowns: the menu belongs to the page it was opened
  // on, so following any link closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;
  const drawerId = `mobile-nav-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<SVGPathElement>(null);
  const notchRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { os } = usePlatform();
  const scrolled = useScrolled(24);
  // On a phone the bar is a plain light strip, with black text and a black button.
  const phone = useMediaQuery('(max-width: 767px)');

  useNotchMorph(scrolled && !menuOpen, {
    bar: rootRef,
    outline: outlineRef,
    notch: notchRef,
    pill: pillRef,
  });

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
      <div ref={pillRef} className={styles.pill} aria-hidden="true" />
      <svg className={styles.shape} aria-hidden="true" focusable="false">
        <path ref={outlineRef} className={styles.outline} />
      </svg>

      <div ref={notchRef} className={styles.notch} data-theme={phone ? undefined : 'inverse'}>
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
