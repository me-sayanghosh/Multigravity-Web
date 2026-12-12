import {
  downloadsFor,
  formatLabels,
  osLabels,
  type DownloadAsset,
  type Format,
  type OS,
} from '@/config/downloads';
import { requirements } from '@/config/requirements';
import { CliInstall } from './CliInstall';
import { DownloadOption } from './DownloadOption';
import { InstallSteps } from './InstallSteps';
import styles from './OsPanel.module.css';

/** How to choose between this OS's builds. */
const guidance: Partial<Record<OS, string>> = {
  mac: 'Choose Apple Silicon for Macs with an M-series chip, and Intel for older Macs. Not sure? Apple menu → About This Mac shows the chip.',
  windows:
    'Most Windows PCs need x64. Choose ARM64 for Snapdragon and other ARM laptops. Settings → System → About shows the system type.',
  linux:
    'The AppImage runs on almost any distribution. On Ubuntu, Debian and Mint, the .deb installs system-wide and pulls in its dependencies. Run uname -m to see your architecture: x86_64 means x64, aarch64 means ARM64.',
};

/** Packages that need a word of explanation when an OS offers more than one. */
const formatNotes: Partial<Record<Format, string>> = {
  AppImage: 'Portable: make it executable and run it. No installation needed.',
  deb: 'For Ubuntu, Debian, Linux Mint and other Debian-based systems.',
};

export type OsPanelProps = {
  os: OS;
  /** Id of the recommended asset, if any. */
  recommendedId?: string | null;
  /** Whether that recommendation is certain (see recommendDownload). */
  certain?: boolean;
  onDownload?: (asset: DownloadAsset) => void;
};

/** Every build for one operating system. */
export function OsPanel({ os, recommendedId = null, certain = true, onDownload }: OsPanelProps) {
  const assets = downloadsFor(os);
  const headingId = `panel-title-${os}`;
  const formats = [...new Set(assets.map((asset) => asset.format))];

  return (
    <div className={styles.panel} aria-labelledby={headingId} role="group">
      <div className={styles.intro}>
        <h2 id={headingId} className="t-3xl">
          MultiGravity for {osLabels[os]}
        </h2>
        {guidance[os] && <p className={styles.guidance}>{guidance[os]}</p>}
      </div>
      {formats.length === 1 ? (
        <div className={styles.options}>
          {assets.map((asset) => (
            <DownloadOption
              key={asset.id}
              asset={asset}
              recommended={asset.id === recommendedId}
              certain={certain}
              onDownload={onDownload}
            />
          ))}
        </div>
      ) : (
        formats.map((format) => (
          <section key={format} className={styles.group} aria-labelledby={`group-${os}-${format}`}>
            <div className={styles.groupHead}>
              <h3 id={`group-${os}-${format}`} className="t-2xl">
                {formatLabels[format]}
              </h3>
              {formatNotes[format] && <p className={styles.guidance}>{formatNotes[format]}</p>}
            </div>
            <div className={styles.options}>
              {assets
                .filter((asset) => asset.format === format)
                .map((asset) => (
                  <DownloadOption
                    key={asset.id}
                    asset={asset}
                    headingLevel={4}
                    recommended={asset.id === recommendedId}
                    certain={certain}
                    onDownload={onDownload}
                  />
                ))}
            </div>
          </section>
        ))
      )}

      <InstallSteps os={os} />

      <CliInstall os={os} />

      <section className={styles.requirements} aria-labelledby={`requirements-${os}`}>
        <h3 id={`requirements-${os}`} className="t-xl">
          System requirements
        </h3>
        <ul role="list">
          {requirements[os].items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
