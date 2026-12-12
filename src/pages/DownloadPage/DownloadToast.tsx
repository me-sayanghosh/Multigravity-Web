import { useEffect } from 'react';
import { Icon } from '@/components/Icon';
import { osLabels, type DownloadAsset } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import styles from './DownloadToast.module.css';

export type DownloadToastProps = {
  asset: DownloadAsset;
  onClose: () => void;
  /** Showcase mode: the file is not published yet, so nothing downloaded. */
  preview?: boolean;
  /** How long the toast stays up, in ms. */
  timeoutMs?: number;
};

const version = latestRelease.version;

/** Moves the install steps for an OS into view and focus. */
function showInstallSteps(asset: DownloadAsset) {
  const heading = document.getElementById(`install-${asset.os}`);
  if (!heading) return;
  heading.setAttribute('tabindex', '-1');
  heading.scrollIntoView({ block: 'start' });
  heading.focus({ preventScroll: true });
}

/** "Thanks for downloading" with a shortcut to the install steps. */
export function DownloadToast({
  asset,
  onClose,
  preview = false,
  timeoutMs = 10_000,
}: DownloadToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [asset, onClose, timeoutMs]);

  return (
    <div className={`${styles.toast} no-print`} role="status" data-theme="inverse">
      <span className={styles.icon} data-preview={preview || undefined}>
        <Icon name={preview ? 'download' : 'check'} />
      </span>
      <div className={styles.text}>
        <p className={styles.title}>
          {preview ? 'Not published yet' : 'Thanks for downloading MultiGravity'}
        </p>
        <p className={styles.detail}>
          {preview
            ? `${asset.fileName} will be here once version ${version} is released on GitHub.`
            : `${osLabels[asset.os]}, ${asset.archLabel}. Your download should start in a moment.`}
        </p>
      </div>
      <button
        type="button"
        className={styles.action}
        onClick={() => {
          showInstallSteps(asset);
          onClose();
        }}
      >
        Install steps
      </button>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Dismiss">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
