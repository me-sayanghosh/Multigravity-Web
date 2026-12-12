import { Link, NavLink } from 'react-router';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { isExternal, isNavGroup, mainNav, type NavLink as NavLinkItem } from '@/config/navigation';
import { site } from '@/config/site';
import styles from './NavBar.module.css';

/** Top navigation: logo, primary links, and the GitHub and Download actions. */
export function NavBar() {
  return (
    <div className={styles.bar}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label={`${site.name} home`}>
          <Logo label="" size={22} />
        </Link>

        <nav aria-label="Main" className={styles.nav}>
          <ul role="list" className={styles.links}>
            {mainNav.map((item) =>
              isNavGroup(item) ? (
                <li key={item.label}>
                  <button type="button" className={styles.link}>
                    {item.label}
                    <Icon name="chevron-down" size={16} />
                  </button>
                </li>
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
        </div>
      </div>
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
