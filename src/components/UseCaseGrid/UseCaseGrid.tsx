import { Link } from 'react-router';
import { screenshots } from '@/assets/screenshots';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { Screenshot } from '@/components/Screenshot';
import type { UseCase } from '@/content/useCases';
import styles from './UseCaseGrid.module.css';

export type UseCaseGridProps = {
  useCases: UseCase[];
  className?: string;
};

/** Cards linking to /use-cases/:slug, each with a screenshot crop. */
export function UseCaseGrid({ useCases, className }: UseCaseGridProps) {
  return (
    <ul className={[styles.grid, className].filter(Boolean).join(' ')} role="list">
      {useCases.map((useCase, index) => (
        <Reveal as="li" key={useCase.slug} delay={index * 80}>
          <Link to={`/use-cases/${useCase.slug}`} className={styles.card}>
            <span className={styles.media}>
              <Screenshot
                shot={screenshots[useCase.media]}
                sizes="(min-width: 1024px) 33vw, 100vw"
                decorative
                className={styles.image}
              />
            </span>
            <span className={styles.body}>
              <span className={`t-2xl ${styles.title}`}>{useCase.title}</span>
              <span className={styles.summary}>{useCase.summary}</span>
              <span className={styles.more}>
                Learn more
                <Icon name="arrow-right" size={16} className={styles.arrow} />
              </span>
            </span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
