import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '@/components/Icon';
import { isExternal, type NavGroup } from '@/config/navigation';
import styles from './NavBar.module.css';

/** How long the menu stays open after the mouse leaves, so it is easy to reach. */
const CLOSE_DELAY_MS = 150;

/**
 * Disclosure-style dropdown for a nav group (a button that shows a panel of
 * links). Opens on click, or on hover with a mouse.
 *
 * Keyboard: ↓/↑ on the button opens the menu and focuses the first/last
 * link; ↓/↑/Home/End move between links; Esc closes and returns focus to the
 * button; tabbing out closes it.
 */
export function NavDropdown({ group }: { group: NavGroup }) {
  const { pathname } = useLocation();
  // Remember the page the menu was opened on. Following a link changes the
  // page, so the menu closes by itself without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);

  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Set when hover opened the menu, so the click that follows does not close it. */
  const openedByHover = useRef(false);
  /** Which link to focus once the panel has rendered open. */
  const pendingFocus = useRef<'first' | 'last' | null>(null);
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

  // Move focus into the panel after it opens from the keyboard.
  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const links = panelLinks();
    (pendingFocus.current === 'first' ? links[0] : links[links.length - 1])?.focus();
    pendingFocus.current = null;
  });

  function panelLinks(): HTMLAnchorElement[] {
    return Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
  }

  const closeAndFocusTrigger = () => {
    setOpenOn(null);
    triggerRef.current?.focus();
  };

  const onTriggerClick = () => {
    if (openedByHover.current && open) {
      openedByHover.current = false;
      return;
    }
    setOpen(!open);
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      pendingFocus.current = event.key === 'ArrowDown' ? 'first' : 'last';
      if (open) {
        const links = panelLinks();
        (event.key === 'ArrowDown' ? links[0] : links[links.length - 1])?.focus();
        pendingFocus.current = null;
      } else {
        setOpen(true);
      }
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpenOn(null);
    }
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const links = panelLinks();
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    let next: HTMLAnchorElement | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = links[(index + 1) % links.length];
        break;
      case 'ArrowUp':
        next = links[(index - 1 + links.length) % links.length];
        break;
      case 'Home':
        next = links[0];
        break;
      case 'End':
        next = links[links.length - 1];
        break;
      case 'Escape':
        event.preventDefault();
        closeAndFocusTrigger();
        return;
      default:
        return;
    }
    event.preventDefault();
    next?.focus();
  };

  // Close when keyboard focus leaves the dropdown entirely.
  const onBlur = (event: FocusEvent<HTMLLIElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !rootRef.current?.contains(next)) setOpenOn(null);
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    if (!open) openedByHover.current = true;
    setOpen(true);
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      openedByHover.current = false;
      setOpenOn(null);
    }, CLOSE_DELAY_MS);
  };

  return (
    <li
      ref={rootRef}
      className={styles.dropdown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onBlur={onBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.link}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onTriggerClick}
        onKeyDown={onTriggerKeyDown}
      >
        {group.label}
        <Icon name="chevron-down" size={16} />
      </button>

      {/* Arrow keys and Escape are handled for the links inside this panel. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        hidden={!open}
        onKeyDown={onPanelKeyDown}
      >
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
