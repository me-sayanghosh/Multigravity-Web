import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

export type PageHeaderProps = {
  /** Small label above the title. */
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons or links under the lead. */
  children?: ReactNode;
  /** Centre the header (landing-style pages) instead of aligning left. */
  centered?: boolean;
  /** Content above the eyebrow, e.g. breadcrumbs. */
  before?: ReactNode;
};

/** The opening block of a secondary page: eyebrow, h1, lead and actions. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
  centered = false,
  before,
}: PageHeaderProps) {
  return (
    <header className={`container ${styles.header}`} data-centered={centered || undefined}>
      {before}
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1 className={`t-6xl ${styles.title}`}>{title}</h1>
      {lead && <p className={`t-xl ${styles.lead}`}>{lead}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
