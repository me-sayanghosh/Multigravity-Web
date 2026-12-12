import { Link } from 'react-router';
import { Icon, type IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { footerNav, isExternal, type NavLink } from '@/config/navigation';
import { site } from '@/config/site';
import styles from './Footer.module.css';

type Social = { label: string; href: string; icon: IconName };

/** GitHub plus any social profiles that are configured (empty ones are skipped). */
const candidates: { label: string; href: string | null; icon: IconName }[] = [
  { label: 'GitHub', href: site.links.github, icon: 'github' },
  { label: 'X', href: site.social.x, icon: 'x' },
  { label: 'YouTube', href: site.social.youtube, icon: 'youtube' },
];
const socials: Social[] = candidates.filter((s): s is Social => typeof s.href === 'string');

/** Site footer: brand statement, link columns and the legal row. */
export function Footer() {
  return (
    <footer className={`${styles.footer} no-print`}>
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

        <div className={styles.bottom}>
          <div className={styles.legal}>
            <p>
              © {new Date().getFullYear()} {site.name}
            </p>
            <p className={styles.disclaimer}>{site.disclaimer}</p>
          </div>
          <ul role="list" className={styles.socials}>
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  className={styles.social}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name={social.icon} size={18} />
                  <span className="visually-hidden">{social.label} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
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
