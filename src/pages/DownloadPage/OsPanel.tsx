import { downloadsFor, formatLabels, osLabels, type Format, type OS } from '@/config/downloads';
import { requirements } from '@/config/requirements';
import { CliInstall } from './CliInstall';
import { DownloadOption, type DownloadOptionProps } from './DownloadOption';
import { InstallSteps } from './InstallSteps';
import styles from './OsPanel.module.css';

/** How to choose between this OS's builds. */
const guidance: Partial<Record<OS, string>> = {
  mac: 'For Macs with an M-series chip. Not sure? Apple menu → About This Mac shows the chip. There is no Intel build yet.',
  windows:
    'For 64-bit (x64) PCs. The install command below is the easiest way: Windows warns about a downloaded .exe, because the program is not signed by Microsoft yet.',
  linux: 'For 64-bit (x64) distributions from 2022 or later, such as Ubuntu 22.04.',
};

/** Packages that need a word of explanation when an OS offers more than one. */
const formatNotes: Partial<Record<Format, string>> = {};

export type OsPanelProps = {
  os: OS;
  /** Id of the recommended asset, if any. */
  recommendedId?: string | null;
  /** Whether that recommendation is certain (see recommendDownload). */
  certain?: boolean;
  onDownload?: DownloadOptionProps['onDownload'];
  onInstall?: DownloadOptionProps['onInstall'];
};

/** Every build for one operating system. */
export function OsPanel({
  os,
  recommendedId = null,
  certain = true,
  onDownload,
  onInstall,
}: OsPanelProps) {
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
              onInstall={onInstall}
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
                    onInstall={onInstall}
                  />
                ))}
            </div>
          </section>
        ))
      )}

      <CliInstall os={os} />

      <InstallSteps os={os} />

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
