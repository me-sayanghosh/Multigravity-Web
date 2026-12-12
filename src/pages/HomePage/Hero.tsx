import { site } from '@/config/site';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.inner}`}>
        <h1 id="hero-title" className="t-landing">
          {site.tagline}
        </h1>
      </div>
    </section>
  );
}
