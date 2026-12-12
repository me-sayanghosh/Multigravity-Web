import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { osIcons } from '@/components/DownloadCta';
import { Icon } from '@/components/Icon';
import { Section } from '@/components/Section';
import { osLabels, type OS } from '@/config/downloads';
import { engineRequirement, latestRelease } from '@/config/releases';
import { usePlatform } from '@/hooks/usePlatform';
import { recommendDownload } from '@/lib/recommendDownload';
import styles from './ClosingDownload.module.css';

const allOs: OS[] = ['mac', 'windows', 'linux'];

/**
 * Last call to action. The visitor's OS gets the primary button, labelled
 * with the build we would recommend; the other systems follow as secondary
 * buttons. Unknown OS (phones, ChromeOS): three equal buttons.
 */
export function ClosingDownload() {
  const platform = usePlatform();
  const recommendation = recommendDownload(platform);
  const primaryOs = recommendation?.primary.os ?? null;
  const others = allOs.filter((os) => os !== primaryOs);

  return (
    <Section tone="inverse" inset aria-labelledby="closing-title" className={styles.closing}>
      <div className={styles.inner}>
        <h2 id="closing-title" className={`t-5xl ${styles.title}`}>
          Every account. Every agent. One app.
        </h2>
        <p className={`t-lg ${styles.lead}`}>
          MultiGravity {latestRelease.version} for macOS, Windows and Linux.
        </p>

        <div className={styles.actions}>
          {recommendation && (
            <Button
              href={`/download#${recommendation.primary.os}`}
              size="lg"
              iconStart={<Icon name={osIcons[recommendation.primary.os]} />}
            >
              {recommendation.primary.label}
            </Button>
          )}
          {others.map((os) => (
            <Button
              key={os}
              href={`/download#${os}`}
              size="lg"
              variant={recommendation ? 'secondary' : 'primary'}
              iconStart={<Icon name={osIcons[os]} />}
            >
              {recommendation ? osLabels[os] : `Download for ${osLabels[os]}`}
            </Button>
          ))}
        </div>

        <p className={styles.note}>
          Requires the {engineRequirement.name} {engineRequirement.minVersion} or later and Git.{' '}
          <Link to="/download" className={styles.link}>
            All downloads and checksums
          </Link>
        </p>
      </div>
    </Section>
  );
}
