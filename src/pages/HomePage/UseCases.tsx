import { Link } from 'react-router';
import { screenshots, type ScreenshotKey } from '@/assets/screenshots';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { Screenshot } from '@/components/Screenshot';
import { SectionHeading } from '@/components/SectionHeading';
import { useCases } from '@/content/useCases';
import styles from './UseCases.module.css';

/** Which screenshot crop illustrates each use case. */
const cardShot: Record<string, ScreenshotKey> = {
  'solo-developer': 'workspace',
  'team-lead': 'overview',
  'security-conscious': 'diff-review',
};

export function UseCases() {
  return (
    <section className={styles.useCases} aria-labelledby="use-cases-title">
      <div className="container">
        <SectionHeading
          id="use-cases-title"
          eyebrow="Use cases"
          title="Built for developers"
          lead="However you work, MultiGravity keeps every agent moving and every change reviewable."
        />
        <ul className={styles.grid} role="list">
          {useCases.map((useCase, index) => (
            <Reveal as="li" key={useCase.slug} delay={index * 80}>
              <Link to={`/use-cases/${useCase.slug}`} className={styles.card}>
                <span className={styles.media}>
                  <Screenshot
                    shot={screenshots[cardShot[useCase.slug] ?? 'overview']}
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
      </div>
    </section>
  );
}
