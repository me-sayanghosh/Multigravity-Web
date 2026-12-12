import { Badge } from '@/components/Badge';
import { formatReleaseDate, latestRelease } from '@/config/releases';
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
      </header>
    </div>
  );
}
