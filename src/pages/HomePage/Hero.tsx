import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { DownloadCta, osIcons } from '@/components/DownloadCta';
import { IridescentSilk } from '@/components/IridescentSilk';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { TypedText } from '@/components/TypedText';
import { AnnouncementBar } from '@/layout/AnnouncementBar';
import { osLabels, type OS } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { site } from '@/config/site';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './Hero.module.css';

const platforms: OS[] = ['mac', 'windows', 'linux'];

export function Hero() {
  const { os } = usePlatform();

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <IridescentSilk />
      <div className={`container ${styles.inner}`}>
        <div className={styles.announcementSlot}>
          <AnnouncementBar variant="pill" />
        </div>
        <p className={styles.lockup}>
          <Logo variant="mark" size={28} label="" />
          <span>{site.name}</span>
        </p>
        <h1 id="hero-title" className={`t-landing ${styles.title}`}>
          <TypedText text={site.tagline} startDelay={450} />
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
        <p className={styles.platforms}>
          <span>Version {latestRelease.version} for</span>
          <span className={styles.platformList}>
            {platforms.map((platform) => (
              <Link key={platform} to={`/download#${platform}`} className={styles.platform}>
                <Icon name={osIcons[platform]} />
                {osLabels[platform]}
              </Link>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
