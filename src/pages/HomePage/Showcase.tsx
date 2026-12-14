import { useEffect, useRef, useState } from 'react';
import { screenshots } from '@/assets/screenshots';
import { Icon } from '@/components/Icon';
import { MediaFrame } from '@/components/MediaFrame';
import { Screenshot } from '@/components/Screenshot';
import { STEP_MS, tour } from '@/content/tour';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import styles from './Showcase.module.css';

/**
 * Screenshot showcase under the hero. "Play the tour" steps through the
 * screenshots with captions; it can be paused, and each step can be picked
 * directly.
 */
export function Showcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  // Drives the frame's grow-in as it scrolls up from under the hero.
  useScrollProgress(sectionRef);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % tour.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const step = tour[index]!;

  return (
    <section ref={sectionRef} className={styles.showcase} aria-labelledby="showcase-title">
      <div className="container">
        <h2 id="showcase-title" className="visually-hidden">
          See MultiGravity in action
        </h2>
        <MediaFrame aspectRatio="16 / 10" tone="inverse" className={styles.frame}>
          <div className={styles.slides}>
            {tour.map((item, i) => (
              <div key={item.shot} className={styles.slide} data-active={i === index || undefined}>
                <Screenshot
                  shot={screenshots[item.shot]}
                  priority={i === 0}
                  sizes="(min-width: 1280px) 1200px, 100vw"
                />
              </div>
            ))}
          </div>
        </MediaFrame>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.play}
            onClick={() => setPlaying((value) => !value)}
          >
            <Icon name={playing ? 'pause' : 'play'} />
            {playing ? 'Pause the tour' : 'Play the tour'}
          </button>

          <ol className={styles.steps} role="list">
            {tour.map((item, i) => (
              <li key={item.shot}>
                <button
                  type="button"
                  className={styles.step}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => setIndex(i)}
                >
                  <span className={styles.progress} aria-hidden="true">
                    <span
                      key={`${index}-${playing}`}
                      className={styles.bar}
                      data-running={(playing && i === index) || undefined}
                      data-done={i < index || (!playing && i === index) || undefined}
                    />
                  </span>
                  {item.title}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <p className={styles.caption} aria-live={playing ? 'off' : 'polite'}>
          {step.caption}
        </p>
      </div>
    </section>
  );
}
