import { Button, type ButtonSize, type ButtonVariant } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { osLabels, type OS } from '@/config/downloads';
import styles from './DownloadCta.module.css';

const osIcons: Record<OS, IconName> = { mac: 'apple', windows: 'windows', linux: 'linux' };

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
 * "Download for macOS"-style call to action that links to the download page.
 * The OS comes from usePlatform(); when it is unknown (phones, ChromeOS,
 * unrecognised browsers) the label is just "Download".
 */
export function DownloadCta({
  os = null,
  size = 'md',
  variant = 'primary',
  compact = false,
  className,
}: DownloadCtaProps) {
  const href = os ? `/download#${os}` : '/download';

  return (
    <Button
      href={href}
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
