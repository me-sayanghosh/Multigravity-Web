import { Logo } from '@/components/Logo';
import { site } from '@/config/site';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.inner}`}>
        <p className={styles.lockup}>
          <Logo variant="mark" size={28} label="" />
          <span>{site.name}</span>
        </p>
        <h1 id="hero-title" className={`t-landing ${styles.title}`}>
          {site.tagline}
        </h1>
        <p className={`t-xl ${styles.lead}`}>
          Run Antigravity agents across all of your own accounts in parallel, each in its own
          isolated profile and git worktree.
        </p>
      </div>
    </section>
  );
}
