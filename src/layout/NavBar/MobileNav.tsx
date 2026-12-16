import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { isExternal, isNavGroup, mainNav, type NavLink } from '@/config/navigation';
import { site } from '@/config/site';
import { useGoToDownload } from '@/hooks/useGoToDownload';
import styles from './MobileNav.module.css';

type MobileNavProps = {
  id: string;
  open: boolean;
  onNavigate: () => void;
};

/** Full-screen menu for narrow screens. Every group is listed open. */
export function MobileNav({ id, open: menuOpen, onNavigate }: MobileNavProps) {
  const goToDownload = useGoToDownload();
  return (
    <div id={id} className={styles.drawer} hidden={!menuOpen}>
      <nav aria-label="Main menu" className={styles.nav}>
        {mainNav.map((item) =>
          isNavGroup(item) ? (
            <section key={item.label} className={styles.group}>
              <h2 className={styles.groupLabel}>{item.label}</h2>
              <ul role="list" className={styles.list}>
                {item.links.map((link) => (
                  <li key={link.label}>
                    <DrawerLink link={link} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <ul role="list" className={styles.list} key={item.label}>
              <li>
                <DrawerLink link={item} onNavigate={onNavigate} large />
              </li>
            </ul>
          ),
        )}
      </nav>

      <div className={styles.footer}>
        <Button
          size="lg"
          fullWidth
          iconEnd={<Icon name="download" />}
          onClick={() => {
            onNavigate();
            goToDownload();
          }}
        >
          Download {site.name}
        </Button>
      </div>
    </div>
  );
}

function DrawerLink({
  link,
  onNavigate,
  large = false,
}: {
  link: NavLink;
  onNavigate: () => void;
  large?: boolean;
}) {
  const className = [styles.link, large && styles.large].filter(Boolean).join(' ');

  if (isExternal(link.href)) {
    return (
      <a href={link.href} className={className} target="_blank" rel="noopener noreferrer">
        {link.label}
        <Icon name="arrow-up-right" size={16} />
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link to={link.href} className={className} onClick={onNavigate}>
      {link.label}
    </Link>
  );
}
