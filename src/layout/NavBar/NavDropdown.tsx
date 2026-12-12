import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '@/components/Icon';
import { isExternal, type NavGroup } from '@/config/navigation';
import styles from './NavBar.module.css';

/** How long the menu stays open after the mouse leaves, so it is easy to reach. */
const CLOSE_DELAY_MS = 150;

/**
 * Disclosure-style dropdown for a nav group (a button that shows a panel of
 * links). Opens on click, or on hover with a mouse.
 */
export function NavDropdown({ group }: { group: NavGroup }) {
  const { pathname } = useLocation();
  // Remember the page the menu was opened on. Following a link changes the
  // page, so the menu closes by itself without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);

  const rootRef = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const panelId = `nav-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Close on a click or tap outside.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenOn(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenOn(null), CLOSE_DELAY_MS);
  };

  return (
    <li
      ref={rootRef}
      className={styles.dropdown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        type="button"
        className={styles.link}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {group.label}
        <Icon name="chevron-down" size={16} />
      </button>

      <div id={panelId} className={styles.panel} hidden={!open}>
        <ul role="list" className={styles.panelList}>
          {group.links.map((link) => (
            <li key={link.label}>
              {isExternal(link.href) ? (
                <a
                  href={link.href}
                  className={styles.panelLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <PanelLinkContent label={link.label} description={link.description} external />
                </a>
              ) : (
                <Link to={link.href} className={styles.panelLink}>
                  <PanelLinkContent label={link.label} description={link.description} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function PanelLinkContent({
  label,
  description,
  external = false,
}: {
  label: string;
  description?: string;
  external?: boolean;
}) {
  return (
    <>
      <span className={styles.panelLabel}>
        {label}
        {external && <Icon name="arrow-up-right" size={14} />}
        {external && <span className="visually-hidden"> (opens in a new tab)</span>}
      </span>
      {description && <span className={styles.panelDescription}>{description}</span>}
    </>
  );
}
