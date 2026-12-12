import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import type { Feature } from '@/content/features';
import styles from './FeatureRow.module.css';

export type FeatureRowProps = {
  feature: Feature;
  /** Screenshot or illustration for the feature. */
  media: ReactNode;
  /** h3 under a section heading (home); h2 when rows are the page's sections. */
  headingLevel?: 2 | 3;
  /** Sets the row's id, so /page#feature-id links land on it. */
  anchor?: boolean;
};

/** One feature: copy and checklist beside its media. */
export function FeatureRow({ feature, media, headingLevel = 3, anchor = false }: FeatureRowProps) {
  const titleId = `feature-${feature.id}`;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <article id={anchor ? feature.id : undefined} className={styles.row} aria-labelledby={titleId}>
      <Reveal className={styles.copy}>
        <p className={styles.eyebrow}>{feature.eyebrow}</p>
        <Heading id={titleId} className={`t-3xl ${styles.title}`}>
          {feature.title}
        </Heading>
        <p className={`t-lg ${styles.description}`}>{feature.description}</p>
        <ul className={styles.points} role="list">
          {feature.points.map((point) => (
            <li key={point}>
              <Icon name="check" className={styles.check} />
              {point}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal className={styles.media} delay={120}>
        {media}
      </Reveal>
    </article>
  );
}
