import { screenshots, isScreenshotKey } from '@/assets/screenshots';
import { MediaFrame } from '@/components/MediaFrame';
import { Screenshot } from '@/components/Screenshot';
import { SectionHeading } from '@/components/SectionHeading';
import { features, type Feature } from '@/content/features';
import { FeatureRow } from './FeatureRow';
import { PhoneIllustration } from '@/components/PhoneIllustration';
import styles from './Features.module.css';

function FeatureMedia({ feature }: { feature: Feature }) {
  if (feature.media === 'mobile') return <PhoneIllustration />;
  if (!isScreenshotKey(feature.media)) return null;
  return (
    <MediaFrame aspectRatio="16 / 10" tone="inverse">
      <Screenshot
        shot={screenshots[feature.media]}
        sizes="(min-width: 1024px) 58vw, 100vw"
        className={styles.screenshot}
      />
    </MediaFrame>
  );
}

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
