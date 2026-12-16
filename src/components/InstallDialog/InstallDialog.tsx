import { useEffect, useRef, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button';
import { CodeBlock } from '@/components/CodeBlock';
import { Icon } from '@/components/Icon';
import { formatLabels, osLabels, type DownloadAsset } from '@/config/downloads';
import { site } from '@/config/site';
import { cliSnippets } from '@/content/cliInstall';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useScrollLock } from '@/hooks/useScrollLock';
import styles from './InstallDialog.module.css';

export type InstallDialogProps = {
  /** The build the visitor chose; its OS decides the command and the fallback file. */
  asset: DownloadAsset;
  onClose: () => void;
  /** Called when the visitor picks the file instead of the command. */
  onDownload?: (asset: DownloadAsset, event: MouseEvent<HTMLAnchorElement>) => void;
};

const scriptName = (asset: DownloadAsset) =>
  asset.os === 'windows' ? 'install.ps1' : 'install.sh';

/** Step-by-step copy for the pop-up, per OS. */
function steps(asset: DownloadAsset): { title: string; text: string }[] {
  if (asset.os === 'windows') {
    return [
      { title: 'Open PowerShell', text: 'Press the Windows key, type PowerShell and press Enter.' },
      { title: 'Paste the command', text: 'Copy it below, paste it in and press Enter.' },
      { title: 'Open MultiGravity', text: 'It is in your Start menu. Sign in and you are set.' },
    ];
  }
  return [
    {
      title: 'Open Terminal',
      text:
        asset.os === 'mac'
          ? 'Press ⌘ Space, type Terminal and press Enter.'
          : 'Open your terminal of choice.',
    },
    { title: 'Paste the command', text: 'Copy it below, paste it in and press Return.' },
    {
      title: 'Open MultiGravity',
      text: 'It opens by itself when the install ends. Sign in and you are set.',
    },
  ];
}

/**
 * The install pop-up: the one-line command first, a link to read the script
 * before running it, and the plain file for anyone who prefers an installer.
 */
export function InstallDialog({ asset, onClose, onDownload }: InstallDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useFocusTrap(ref, true);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus();
  }, []);

  const [snippet] = cliSnippets(asset.os);
  const script = scriptName(asset);
  const fileKind = formatLabels[asset.format].match(/\(([^)]+)\)/)?.[1] ?? asset.format;

  // Portalled to <body> so no page stacking context (the sticky nav) can sit above it.
  return createPortal(
    <div
      role="presentation"
      className={`${styles.backdrop} no-print`}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={ref}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-dialog-title"
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>

        <p className={styles.eyebrow}>
          <Icon name="terminal" size={16} />
          {osLabels[asset.os]} · about 30 seconds
        </p>
        <h2 id="install-dialog-title" className="t-3xl">
          Install MultiGravity
        </h2>
        <p className={styles.lead}>
          One command downloads the newest version, checks its checksum and installs it. Nothing
          needs sudo.
        </p>

        <ol className={styles.steps}>
          {steps(asset).map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <p className={styles.stepTitle}>{step.title}</p>
                <p className={styles.stepText}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {snippet && <CodeBlock title={snippet.title} code={snippet.code} prompt />}

        <a
          className={styles.script}
          href={`${site.url}/${script}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the script ({script}) before you run it
          <Icon name="arrow-right" size={16} />
        </a>

        <div className={styles.alt}>
          <p>Prefer an installer? Download the {fileKind} file instead.</p>
          <Button
            href={asset.url}
            download={asset.fileName}
            newTab={false}
            variant="secondary"
            iconEnd={<Icon name="download" />}
            aria-label={`Download the ${fileKind} instead`}
            onClick={(event: MouseEvent<HTMLAnchorElement>) => onDownload?.(asset, event)}
          >
            Download the {fileKind} instead
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
