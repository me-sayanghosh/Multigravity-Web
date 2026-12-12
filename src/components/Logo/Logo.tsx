import { useId, type CSSProperties } from 'react';
import styles from './Logo.module.css';

type LogoProps = {
  /** "full" shows the mark and the wordmark; "mark" shows the four orbs only. */
  variant?: 'full' | 'mark';
  /** Height of the mark in px. The wordmark scales with it. */
  size?: number;
  className?: string;
  /**
   * Accessible name. Pass an empty string when the logo sits next to visible
   * text that already names it (the logo is then hidden from screen readers).
   */
  label?: string;
};

/** The MultiGravity logo: four orbs, optionally followed by the wordmark. */
export function Logo({
  variant = 'full',
  size = 24,
  className,
  label = 'MultiGravity',
}: LogoProps) {
  const decorative = label === '';
  const classes = [styles.logo, className].filter(Boolean).join(' ');

  return (
    <span
      className={classes}
      style={{ '--logo-size': `${size}px` } as CSSProperties}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
    >
      <LogoMark />
      {variant === 'full' && (
        <span className={styles.wordmark} aria-hidden="true">
          MultiGravity
        </span>
      )}
    </span>
  );
}

/** The four-orb mark on its own, as inline SVG. */
function LogoMark() {
  // useId() output contains characters like ':' or '«' that break url(#id), so strip them.
  const gradientId = `mg-accent-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg className={styles.mark} viewBox="0 0 112 112" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--palette-brand-sky)" />
          <stop offset="100%" stopColor="var(--palette-brand-indigo)" />
        </linearGradient>
      </defs>
      <circle className={styles.orb} cx="28" cy="28" r="24" fill={`url(#${gradientId})`} />
      <circle className={styles.orb} cx="84" cy="28" r="24" fill="var(--palette-brand-mint)" />
      <circle className={styles.orb} cx="28" cy="84" r="24" fill="var(--palette-brand-amber)" />
      <circle className={styles.orb} cx="84" cy="84" r="24" fill="var(--palette-brand-rose)" />
    </svg>
  );
}
