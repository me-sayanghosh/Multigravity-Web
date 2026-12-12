import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import styles from './ExternalLink.module.css';

export type ExternalLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> & {
  href: string;
  /** Show the ↗ icon after the text. Defaults to true. */
  showIcon?: boolean;
  children: ReactNode;
};

/**
 * Link to another site. Opens in a new tab with rel="noopener noreferrer",
 * shows a ↗ icon, and tells screen-reader users that it opens a new tab.
 */
export function ExternalLink({
  href,
  showIcon = true,
  className,
  children,
  ...rest
}: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={[styles.link, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
      {showIcon && <Icon name="arrow-up-right" size={14} className={styles.icon} />}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
