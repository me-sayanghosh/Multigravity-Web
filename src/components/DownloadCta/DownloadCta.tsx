import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { osLabels, type OS } from '@/config/downloads';
import { useGoToDownload } from '@/hooks/useGoToDownload';
import { osIcons } from './osIcons';
import styles from './DownloadCta.module.css';

export type DownloadCtaProps = {
  /** Visitor's OS, if known. Unknown shows a plain "Download". */
  os?: OS | null;
  size?: ButtonSize;
  variant?: ButtonVariant;
  /** Hide the "for macOS" part on narrow screens (used in the nav). */
  compact?: boolean;
  className?: string;
};

/**
 * "Download for macOS"-style call to action. It takes the visitor to the
 * download section of the home page, where "Download free" opens the install
 * pop-up. When the OS is unknown (phones, ChromeOS, unrecognised browsers)
 * the label is just "Download".
 */
export function DownloadCta({
  os = null,
  size = 'md',
  variant = 'primary',
  compact = false,
  className,
}: DownloadCtaProps) {
  const goToDownload = useGoToDownload();

  return (
    <Button
      onClick={goToDownload}
      size={size}
      variant={variant}
      className={className}
      iconStart={os ? <Icon name={osIcons[os]} /> : undefined}
      iconEnd={os ? undefined : <Icon name="download" />}
    >
      {!os && 'Download'}
      {os && !compact && `Download for ${osLabels[os]}`}
      {os && compact && (
        <>
          Download<span className={styles.compactSuffix}>{` for ${osLabels[os]}`}</span>
        </>
      )}
    </Button>
  );
}
