import { trackDownload } from '@/lib/analytics';
import { useCallback, useState, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { useInstallDialog } from '@/components/InstallDialog';
import type { DownloadAsset } from '@/config/downloads';
import { formatReleaseDate, IS_SHOWCASE, latestRelease } from '@/config/releases';
import { usePlatform } from '@/hooks/usePlatform';
import { recommendDownload } from '@/lib/recommendDownload';
import { JsonLd, Seo, softwareApplication } from '@/components/Seo';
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
export type DownloadPageProps = {
  /** Release files are not published yet; defaults to IS_SHOWCASE. */
  showcase?: boolean;
};

export function DownloadPage({ showcase = IS_SHOWCASE }: DownloadPageProps) {
  const recommendation = recommendDownload(usePlatform());
  const [downloaded, setDownloaded] = useState<DownloadAsset | null>(null);
  const { open: openInstall } = useInstallDialog();
  const closeToast = useCallback(() => setDownloaded(null), []);
  const handleDownload = (asset: DownloadAsset, event: MouseEvent<HTMLAnchorElement>) => {
    // Placeholder links would open a GitHub 404; stay on the page instead.
    if (showcase) event.preventDefault();
    setDownloaded(asset);
    trackDownload(asset, latestRelease.version);
  };

  return (
    <div className={styles.page}>
      <Seo
        title="Download"
        description={`Download MultiGravity ${latestRelease.version} for macOS (Apple Silicon), Windows (x64) and Linux (x64).`}
        path="/download"
      />
      <JsonLd data={softwareApplication()} />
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
        {showcase && (
          <p className={styles.showcase}>
            <strong>Preview.</strong> Version {latestRelease.version} has not been published yet.
            The buttons and commands below use the real file names and will work once the release is
            on GitHub.
          </p>
        )}
        <PlatformTabs
          renderPanel={(os) => (
            <OsPanel
              os={os}
              recommendedId={recommendation?.primary.id ?? null}
              certain={recommendation?.certain ?? false}
              onDownload={handleDownload}
              onInstall={(asset) => openInstall(asset.os)}
            />
          )}
        />
      </section>

      <Prerequisites />

      <MobileCompanion />

      {downloaded && <DownloadToast asset={downloaded} preview={showcase} onClose={closeToast} />}
    </div>
  );
}
