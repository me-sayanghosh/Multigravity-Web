import type { ReactNode } from 'react';
import styles from './SectionHeading.module.css';

export type SectionHeadingProps = {
  /** Small label above the title. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Supporting paragraph under the title. */
  lead?: ReactNode;
  /** Heading level. Pages have one h1; sections use h2. */
  as?: 'h1' | 'h2' | 'h3';
  /** Title size: xl = 6xl, lg = 5xl, md = 4xl, sm = 3xl. */
  size?: 'xl' | 'lg' | 'md' | 'sm';
  align?: 'start' | 'center';
  /** Buttons or links under the lead. */
  actions?: ReactNode;
  /** id for the heading, so the section can use aria-labelledby. */
  id?: string;
  className?: string;
};

const sizeClass = { xl: 't-6xl', lg: 't-5xl', md: 't-4xl', sm: 't-3xl' } as const;

/** Eyebrow, title, lead and actions: the standard opening of a section. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Heading = 'h2',
  size = 'lg',
  align = 'start',
  actions,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <header className={[styles.heading, styles[align], className].filter(Boolean).join(' ')}>
      {eyebrow != null && <p className={styles.eyebrow}>{eyebrow}</p>}
      <Heading id={id} className={`${sizeClass[size]} ${styles.title}`}>
        {title}
      </Heading>
      {lead != null && <p className={`t-lg ${styles.lead}`}>{lead}</p>}
      {actions != null && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
