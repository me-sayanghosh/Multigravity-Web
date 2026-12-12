import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import type { Feature } from '@/content/features';
import styles from './FeatureRow.module.css';

export type FeatureRowProps = {
  feature: Feature;
  /** Screenshot or illustration for the feature. */
  media: ReactNode;
};

/** One feature: copy and checklist beside its media. */
export function FeatureRow({ feature, media }: FeatureRowProps) {
  const titleId = `feature-${feature.id}`;

  return (
    <article className={styles.row} aria-labelledby={titleId}>
      <Reveal className={styles.copy}>
        <p className={styles.eyebrow}>{feature.eyebrow}</p>
        <h3 id={titleId} className={`t-3xl ${styles.title}`}>
          {feature.title}
        </h3>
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
