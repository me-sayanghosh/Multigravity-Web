import { Button } from '@/components/Button';
import { DownloadCta } from '@/components/DownloadCta';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { site } from '@/config/site';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './Hero.module.css';

export function Hero() {
  const { os } = usePlatform();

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
        <div className={styles.actions}>
          <DownloadCta os={os} size="lg" />
          <Button
            href={site.links.github}
            variant="secondary"
            size="lg"
            iconStart={<Icon name="github" />}
          >
            View on GitHub
          </Button>
        </div>
      </div>
    </section>
  );
}
