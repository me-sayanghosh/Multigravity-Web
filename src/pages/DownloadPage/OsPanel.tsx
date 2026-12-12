import { downloadsFor, osLabels, type DownloadAsset, type OS } from '@/config/downloads';
import { DownloadOption } from './DownloadOption';
import styles from './OsPanel.module.css';

/** How to choose between this OS's builds. */
const guidance: Partial<Record<OS, string>> = {
  mac: 'Choose Apple Silicon for Macs with an M-series chip, and Intel for older Macs. Not sure? Apple menu → About This Mac shows the chip.',
  windows:
    'Most Windows PCs need x64. Choose ARM64 for Snapdragon and other ARM laptops. Settings → System → About shows the system type.',
};

export type OsPanelProps = {
  os: OS;
  /** Id of the recommended asset, if any. */
  recommendedId?: string | null;
  onDownload?: (asset: DownloadAsset) => void;
};

/** Every build for one operating system. */
export function OsPanel({ os, recommendedId = null, onDownload }: OsPanelProps) {
  const assets = downloadsFor(os);
  const headingId = `panel-title-${os}`;

  return (
    <div className={styles.panel} aria-labelledby={headingId} role="group">
      <div className={styles.intro}>
        <h2 id={headingId} className="t-3xl">
          MultiGravity for {osLabels[os]}
        </h2>
        {guidance[os] && <p className={styles.guidance}>{guidance[os]}</p>}
      </div>
      <div className={styles.options}>
        {assets.map((asset) => (
          <DownloadOption
            key={asset.id}
            asset={asset}
            recommended={asset.id === recommendedId}
            onDownload={onDownload}
          />
        ))}
      </div>
    </div>
  );
}
