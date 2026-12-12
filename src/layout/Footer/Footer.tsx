import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { footerNav, isExternal, type NavLink } from '@/config/navigation';
import { site } from '@/config/site';
import styles from './Footer.module.css';

/** Site footer: brand statement, link columns and the legal row. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logoLink} aria-label={`${site.name} home`}>
            <Logo label="" size={28} />
          </Link>
          <p className={`t-4xl ${styles.tagline}`}>{site.tagline}</p>
        </div>

        <nav aria-label="Footer" className={styles.columns}>
          {footerNav.map((group) => (
            <section key={group.label} className={styles.column}>
              <h2 className={styles.columnLabel}>{group.label}</h2>
              <ul role="list" className={styles.columnList}>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </footer>
  );
}

function FooterLink({ link }: { link: NavLink }) {
  if (isExternal(link.href)) {
    return (
      <a href={link.href} className={styles.link} target="_blank" rel="noopener noreferrer">
        {link.label}
        <Icon name="arrow-up-right" size={12} />
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link to={link.href} className={styles.link}>
      {link.label}
    </Link>
  );
}
