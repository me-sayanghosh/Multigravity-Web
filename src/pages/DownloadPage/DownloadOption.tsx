import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { formatLabels, type DownloadAsset } from '@/config/downloads';
import { formatBytes } from '@/lib/formatBytes';
import styles from './DownloadOption.module.css';

export type DownloadOptionProps = {
  asset: DownloadAsset;
  /** Marks the build we recommend for this device. */
  recommended?: boolean;
  /** Called when the download link is followed. */
  onDownload?: (asset: DownloadAsset) => void;
};

/** One downloadable build: architecture, package type, file and size. */
export function DownloadOption({ asset, recommended = false, onDownload }: DownloadOptionProps) {
  const titleId = `download-${asset.id}`;

  return (
    <article
      className={styles.option}
      data-recommended={recommended || undefined}
      aria-labelledby={titleId}
    >
      <div className={styles.head}>
        <h3 id={titleId} className={`t-xl ${styles.title}`}>
          {asset.archLabel}
        </h3>
        {recommended && <Badge tone="accent">Recommended for your device</Badge>}
      </div>
      <dl className={styles.meta}>
        <div>
          <dt>Package</dt>
          <dd>{formatLabels[asset.format]}</dd>
        </div>
        <div>
          <dt>File</dt>
          <dd className={styles.file}>{asset.fileName}</dd>
        </div>
        <div>
          <dt>Size</dt>
          <dd>{asset.size === null ? 'Listed with the release' : formatBytes(asset.size)}</dd>
        </div>
      </dl>
      <Button
        href={asset.url}
        download={asset.fileName}
        newTab={false}
        variant={recommended ? 'primary' : 'secondary'}
        iconEnd={<Icon name="download" />}
        onClick={() => onDownload?.(asset)}
        className={styles.button}
      >
        {asset.label}
      </Button>
    </article>
  );
}
