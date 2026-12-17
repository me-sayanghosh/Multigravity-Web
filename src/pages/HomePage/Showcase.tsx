import { useEffect, useRef, useState } from 'react';
import film from '@/assets/film/film.mp4';
import filmAv1 from '@/assets/film/film-av1.mp4';
import filmSmall from '@/assets/film/film-small.mp4';
import poster from '@/assets/film/poster.webp';
import { Icon } from '@/components/Icon';
import { MediaFrame } from '@/components/MediaFrame';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import styles from './Showcase.module.css';

/** True when the film should wait for a click: less motion or less data was asked for. */
function waitsForClick(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return (
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) ||
    (connection?.saveData ?? false)
  );
}

/**
 * The product film under the hero: the real app, recorded with sample data
 * (see scripts/film). It is silent and plays while it is on screen, until the
 * visitor pauses it by clicking it or with the keyboard.
 */
export function Showcase() {
  const [playing, setPlaying] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Set once the visitor pauses, so scrolling back does not start it again. */
  const paused = useRef(false);
  // Drives the frame's grow-in as it scrolls up from under the hero.
  useScrollProgress(sectionRef);

  // A refused play() only means the browser wants a click first.
  const play = () => void videoRef.current?.play()?.catch(() => {});

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;
    if (waitsForClick()) paused.current = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) video.pause();
        else if (!paused.current) play();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    paused.current = playing;
    if (playing) videoRef.current?.pause();
    else play();
  }

  return (
    <section ref={sectionRef} className={styles.showcase} aria-labelledby="showcase-title">
      {/* The text column of every section, so the film starts and ends on the same lines. */}
      <div className="container">
        <h2 id="showcase-title" className="visually-hidden">
          See MultiGravity in action
        </h2>
        <MediaFrame aspectRatio="16 / 10" tone="inverse" className={styles.frame}>
          <video
            ref={videoRef}
            className={styles.film}
            poster={poster}
            width={1920}
            height={1200}
            preload="none"
            muted
            loop
            playsInline
            aria-label="Silent film of MultiGravity: a task is typed in, moves to the next account when quota runs out, asks to run the tests, and its changes are reviewed and applied."
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source src={filmSmall} type="video/mp4" media="(max-width: 767px)" />
            <source src={filmAv1} type='video/mp4; codecs="av01.0.12M.08"' />
            <source src={film} type="video/mp4" />
          </video>
          <button
            type="button"
            className={styles.cover}
            data-paused={!playing || undefined}
            onClick={toggle}
            aria-label={playing ? 'Pause the film' : 'Play the film'}
          >
            <span className={styles.badge}>
              <Icon name={playing ? 'pause' : 'play'} />
            </span>
          </button>
        </MediaFrame>
      </div>
    </section>
  );
}
