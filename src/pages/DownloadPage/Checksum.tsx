import { Icon } from '@/components/Icon';
import type { DownloadAsset } from '@/config/downloads';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { checksumCommand } from '@/lib/checksumCommand';
import styles from './Checksum.module.css';

/**
 * "SHA-256 checksum" disclosure: the published hash with a copy button, and
 * the command to compare it against the downloaded file.
 */
export function Checksum({ asset }: { asset: DownloadAsset }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <details className={styles.checksum}>
      <summary className={styles.summary}>
        <Icon name="chevron-right" size={16} className={styles.chevron} />
        SHA-256 checksum
      </summary>
      <div className={styles.body}>
        {asset.sha256 ? (
          <div className={styles.hashRow}>
            <code className={styles.hash}>{asset.sha256}</code>
            <button
              type="button"
              className={styles.copy}
              onClick={() => asset.sha256 && copy(asset.sha256)}
            >
              <Icon name={copied ? 'check' : 'copy'} size={16} />
              <span>{copied ? 'Copied' : 'Copy'}</span>
              <span className="visually-hidden"> checksum for {asset.fileName}</span>
            </button>
          </div>
        ) : (
          <p className={styles.pending}>The checksum is published with the release.</p>
        )}
        <p className={styles.hint}>Compare it with the output of:</p>
        <code className={styles.command}>{checksumCommand(asset.os, asset.fileName)}</code>
      </div>
    </details>
  );
}
