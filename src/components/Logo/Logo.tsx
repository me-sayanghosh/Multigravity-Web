import { useId, type CSSProperties } from 'react';
import styles from './Logo.module.css';

type LogoProps = {
  /** "full" shows the mark and the wordmark; "mark" shows the orbital mark only. */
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

/** The MultiGravity logo: twin Keplerian orbital crescents and dual ascending cores, optionally followed by the wordmark. */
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

/** The Keplerian multi-orbit mark on its own, as inline SVG. */
function LogoMark() {
  // useId() output contains characters like ':' or '«' that break url(#id), so strip them.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const outerId = `mg-outer-${uid}`;
  const innerId = `mg-inner-${uid}`;
  const coreId = `mg-core-${uid}`;
  const satId = `mg-sat-${uid}`;

  return (
    <svg className={styles.mark} viewBox="0 0 112 112" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={outerId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--palette-brand-sky)" />
          <stop offset="100%" stopColor="var(--palette-brand-indigo)" />
        </linearGradient>
        <linearGradient id={innerId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--palette-brand-mint)" />
          <stop offset="100%" stopColor="var(--palette-brand-sky)" />
        </linearGradient>
        <linearGradient id={coreId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--palette-brand-indigo)" />
          <stop offset="100%" stopColor="var(--palette-brand-rose)" />
        </linearGradient>
        <linearGradient id={satId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--palette-brand-rose)" />
          <stop offset="100%" stopColor="var(--palette-brand-amber)" />
        </linearGradient>
      </defs>
      <path
        className={`${styles.body} ${styles.orbitOuter}`}
        d="M 43.56 15.00 A 45 45 0 1 0 97.00 68.44 A 40 40 0 1 1 43.56 15.00 Z"
        fill={`url(#${outerId})`}
      />
      <g className={`${styles.body} ${styles.orbitInner}`}>
        <path
          d="M 62.02 19.52 A 29.5 29.5 0 1 0 92.48 49.98 A 24.5 24.5 0 1 1 62.02 19.52 Z"
          fill={`url(#${innerId})`}
          transform="rotate(-12 61 51)"
        />
      </g>
      <circle
        className={`${styles.body} ${styles.core}`}
        cx="70"
        cy="42"
        r="11.5"
        fill={`url(#${coreId})`}
      />
      <circle
        className={`${styles.body} ${styles.satellite}`}
        cx="89"
        cy="23"
        r="8"
        fill={`url(#${satId})`}
      />
    </svg>
  );
}
