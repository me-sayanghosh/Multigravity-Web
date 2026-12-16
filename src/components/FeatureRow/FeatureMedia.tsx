import { isScreenshotKey, screenshots } from '@/assets/screenshots';
import { MediaFrame } from '@/components/MediaFrame';
import { Screenshot } from '@/components/Screenshot';
import type { Feature } from '@/content/features';
import styles from './FeatureMedia.module.css';

/** The screenshot that goes with a feature. */
export function FeatureMedia({ feature }: { feature: Feature }) {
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
