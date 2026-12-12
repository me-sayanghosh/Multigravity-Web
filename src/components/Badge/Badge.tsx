import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** ink: dark fill (the "New" pill). accent: blue fill. outline: hairline border. */
  tone?: 'ink' | 'accent' | 'outline';
  children: ReactNode;
};

/** Small uppercase pill for short status words such as "New" or "Beta". */
export function Badge({ tone = 'ink', className, children, ...rest }: BadgeProps) {
  const classes = [styles.badge, styles[tone], className].filter(Boolean).join(' ');
  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
