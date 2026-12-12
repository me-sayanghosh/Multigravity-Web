import { Link } from 'react-router';
import { Logo } from '@/components/Logo';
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
      </div>
    </footer>
  );
}
