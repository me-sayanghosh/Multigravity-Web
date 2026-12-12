import { SectionHeading } from '@/components/SectionHeading';
import { FeatureMedia, FeatureRow } from '@/components/FeatureRow';
import { features } from '@/content/features';
import styles from './Features.module.css';

export function Features() {
  return (
    <section id="features" className={styles.features} aria-labelledby="features-title">
      <div className="container">
        <SectionHeading
          id="features-title"
          eyebrow="Features"
          title="Built for running many agents at once"
          size="lg"
        />
        <div className={styles.list}>
          {features.map((feature) => (
            <FeatureRow
              key={feature.id}
              feature={feature}
              media={<FeatureMedia feature={feature} />}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
