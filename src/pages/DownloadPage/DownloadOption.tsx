import type { MouseEvent } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { formatLabels, osLabels, type DownloadAsset } from '@/config/downloads';
import { formatBytes } from '@/lib/formatBytes';
import { Checksum } from './Checksum';
import styles from './DownloadOption.module.css';

export type DownloadOptionProps = {
  asset: DownloadAsset;
  /** Marks the build we recommend for this device. */
  recommended?: boolean;
  /** False when the recommendation rests on a guessed architecture. */
  certain?: boolean;
  /** Called when the download link is followed; may call event.preventDefault(). */
  onDownload?: (asset: DownloadAsset, event: MouseEvent<HTMLAnchorElement>) => void;
  /**
   * When given, the main button opens the install pop-up (command first) and the
   * file itself becomes a quieter second link.
   */
  onInstall?: (asset: DownloadAsset) => void;
  /** h3 by default; h4 when the option sits under a group heading. */
  headingLevel?: 3 | 4;
};

/** One downloadable build: architecture, package type, file and size. */
export function DownloadOption({
  asset,
  recommended = false,
  certain = true,
  onDownload,
  onInstall,
  headingLevel = 3,
}: DownloadOptionProps) {
  const titleId = `download-${asset.id}`;
  const Heading = headingLevel === 4 ? 'h4' : 'h3';

  return (
    <article
      className={styles.option}
      data-recommended={recommended || undefined}
      aria-labelledby={titleId}
    >
      <div className={styles.head}>
        <Heading id={titleId} className={`t-xl ${styles.title}`}>
          {asset.archLabel}
        </Heading>
        {recommended && (
          <Badge tone="accent">
            {certain ? 'Recommended for your device' : 'Most likely for your device'}
          </Badge>
        )}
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
      {onInstall && (
        <Button
          variant={recommended ? 'primary' : 'secondary'}
          iconEnd={<Icon name="terminal" />}
          onClick={() => onInstall(asset)}
          aria-haspopup="dialog"
          className={styles.button}
        >
          Download free for {osLabels[asset.os]}
        </Button>
      )}
      <Button
        href={asset.url}
        download={asset.fileName}
        newTab={false}
        // Two x64 Linux builds share a label; the package type tells them apart.
        aria-label={`${asset.label}, ${formatLabels[asset.format]}`}
        variant={onInstall ? 'ghost' : recommended ? 'primary' : 'secondary'}
        iconEnd={<Icon name="download" />}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => onDownload?.(asset, event)}
        className={styles.button}
      >
        {onInstall ? `Or download the .${asset.format}` : asset.label}
      </Button>
      <Checksum asset={asset} />
    </article>
  );
}
