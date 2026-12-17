import { DownloadCta, osIcons } from '@/components/DownloadCta';
import { IridescentSilk } from '@/components/IridescentSilk';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { TypedText } from '@/components/TypedText';
import { AnnouncementBar } from '@/layout/AnnouncementBar';
import { osLabels, type OS } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { site } from '@/config/site';
import { useGoToDownload } from '@/hooks/useGoToDownload';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './Hero.module.css';

const platforms: OS[] = ['mac', 'windows', 'linux'];

export function Hero() {
  const { os } = usePlatform();
  const goToDownload = useGoToDownload();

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
          Run Antigravity agents in parallel, each in its own git worktree. When one of your
          accounts runs out of quota, the next takes over.
        </p>
        <div className={styles.actions}>
          <DownloadCta os={os} size="lg" />
        </div>
        <p className={styles.platforms}>
          <span>Version {latestRelease.version} for</span>
          <span className={styles.platformList}>
            {platforms.map((platform) => (
              <button
                key={platform}
                type="button"
                className={styles.platform}
                onClick={goToDownload}
              >
                <Icon name={osIcons[platform]} />
                {osLabels[platform]}
              </button>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
