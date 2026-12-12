import { buildDownloads, osLabels, formatLabels, type OS } from '@/config/downloads';
import type { Release } from '@/config/releases';
import styles from './ReleasesPage.module.css';

const platforms: OS[] = ['mac', 'windows', 'linux'];

export type ReleaseDownloadsProps = {
  release: Release;
  /** Files are not published yet: show names, not links. */
  showcase: boolean;
};

/** Every file of one release, grouped by OS. */
export function ReleaseDownloads({ release, showcase }: ReleaseDownloadsProps) {
  const assets = buildDownloads(release);

  return (
    <details className={styles.downloads}>
      <summary>Downloads for {release.version}</summary>
      <div className={styles.downloadGrid}>
        {platforms.map((os) => (
          <div key={os}>
            <h4 className={styles.osTitle}>{osLabels[os]}</h4>
            <ul role="list" className={styles.files}>
              {assets
                .filter((asset) => asset.os === os)
                .map((asset) => (
                  <li key={asset.id}>
                    {showcase ? (
                      <span className={styles.file}>{asset.fileName}</span>
                    ) : (
                      <a href={asset.url} download={asset.fileName} className={styles.file}>
                        {asset.fileName}
                      </a>
                    )}
                    <span className={styles.fileMeta}>
                      {asset.archLabel} · {formatLabels[asset.format]}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
