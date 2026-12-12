import { Link } from 'react-router';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { formatReleaseDate, latestRelease } from '@/config/releases';
import { osLabels } from '@/config/downloads';
import { PlatformTabs } from './PlatformTabs';
import styles from './DownloadPage.module.css';

/**
 * /download: every build of the latest release, grouped by OS, with the one
 * recommended for the visitor's device highlighted.
 */
export function DownloadPage() {
  return (
    <div className={styles.page}>
      <header className={`container ${styles.header}`}>
        <Badge tone="outline">
          Version {latestRelease.version} · {formatReleaseDate(latestRelease)}
        </Badge>
        <h1 className="t-6xl">Download MultiGravity</h1>
        <p className={`t-xl ${styles.lead}`}>
          One desktop app for every account you own, on macOS, Windows and Linux.
        </p>
        <Link to="/releases" className={styles.previous}>
          View previous releases
          <Icon name="arrow-right" size={16} />
        </Link>
      </header>

      <section className="container" aria-label="Downloads">
        <PlatformTabs renderPanel={(os) => <h2 className="t-3xl">{osLabels[os]}</h2>} />
      </section>
    </div>
  );
}
