import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import type { DownloadAsset } from '@/config/downloads';
import { formatReleaseDate, latestRelease } from '@/config/releases';
import { usePlatform } from '@/hooks/usePlatform';
import { recommendDownload } from '@/lib/recommendDownload';
import { OsPanel } from './OsPanel';
import { DownloadToast } from './DownloadToast';
import { MobileCompanion } from './MobileCompanion';
import { PlatformTabs } from './PlatformTabs';
import { Prerequisites } from './Prerequisites';
import styles from './DownloadPage.module.css';

/**
 * /download: every build of the latest release, grouped by OS, with the one
 * recommended for the visitor's device highlighted.
 */
export function DownloadPage() {
  const recommendation = recommendDownload(usePlatform());
  const [downloaded, setDownloaded] = useState<DownloadAsset | null>(null);
  const closeToast = useCallback(() => setDownloaded(null), []);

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
        <PlatformTabs
          renderPanel={(os) => (
            <OsPanel
              os={os}
              recommendedId={recommendation?.primary.id ?? null}
              certain={recommendation?.certain ?? false}
              onDownload={setDownloaded}
            />
          )}
        />
      </section>

      <Prerequisites />

      <MobileCompanion />

      {downloaded && <DownloadToast asset={downloaded} onClose={closeToast} />}
    </div>
  );
}
