import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Section.module.css';

export type SectionProps = HTMLAttributes<HTMLElement> & {
  /** default: white page. container: soft grey band. inverse: dark band. */
  tone?: 'default' | 'container' | 'inverse';
  /** Vertical padding. "lg" is the standard gap between page sections. */
  spacing?: 'none' | 'md' | 'lg';
  /** Content width: page container, a narrow reading column, or full bleed. */
  width?: 'default' | 'narrow' | 'full';
  /** Draw a tinted band as a rounded card inset from the page edges. */
  inset?: boolean;
  children: ReactNode;
};

/** Page section: sets the vertical rhythm, content width and colour band. */
export function Section({
  tone = 'default',
  spacing = 'lg',
  width = 'default',
  inset = false,
  className,
  children,
  ...rest
}: SectionProps) {
  const classes = [
    styles.section,
    styles[`spacing-${spacing}`],
    styles[`tone-${tone}`],
    inset && tone !== 'default' && styles.inset,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner =
    width === 'full' ? (
      children
    ) : (
      <div className={width === 'narrow' ? 'container-narrow' : 'container'}>{children}</div>
    );

  return (
    <section className={classes} data-theme={tone === 'inverse' ? 'inverse' : undefined} {...rest}>
      {inner}
    </section>
  );
}
