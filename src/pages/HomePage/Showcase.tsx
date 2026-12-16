import { useEffect, useRef, useState, type CSSProperties } from 'react';
import film from '@/assets/film/film.mp4';
import filmAv1 from '@/assets/film/film-av1.mp4';
import filmSmall from '@/assets/film/film-small.mp4';
import poster from '@/assets/film/poster.webp';
import { Icon } from '@/components/Icon';
import { MediaFrame } from '@/components/MediaFrame';
import { chapterAt, tour, TOUR_LENGTH } from '@/content/tour';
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
 * (see scripts/film). It is silent, plays while it is on screen until the
 * visitor pauses it, and each chapter can be picked directly.
 */
export function Showcase() {
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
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

  // The bar of the running chapter follows the film without re-rendering.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const follow = () => {
      showTime();
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function showTime() {
    const time = videoRef.current?.currentTime ?? 0;
    const current = chapterAt(time);
    setChapter(current);
    const start = tour[current]!.at;
    const end = tour[current + 1]?.at ?? TOUR_LENGTH;
    const done = Math.min(1, (time - start) / (end - start));
    stepsRef.current?.style.setProperty('--chapter-progress', done.toFixed(4));
  }

  function toggle() {
    paused.current = playing;
    if (playing) videoRef.current?.pause();
    else play();
  }

  function pick(index: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = tour[index]!.at;
    setChapter(index);
    paused.current = false;
    play();
  }

  return (
    <section ref={sectionRef} className={styles.showcase} aria-labelledby="showcase-title">
      <div className="container">
        <h2 id="showcase-title" className="visually-hidden">
          See MultiGravity in action
        </h2>
        <MediaFrame aspectRatio="16 / 10" className={styles.frame}>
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
            onSeeked={showTime}
          >
            <source src={filmSmall} type="video/mp4" media="(max-width: 767px)" />
            <source src={filmAv1} type='video/mp4; codecs="av01.0.09M.08"' />
            <source src={film} type="video/mp4" />
          </video>
          {/* For the pointer only: the labelled button below does the same. */}
          <button
            type="button"
            className={styles.cover}
            data-paused={!playing || undefined}
            onClick={toggle}
            tabIndex={-1}
            aria-hidden="true"
          >
            <span className={styles.badge}>
              <Icon name="play" />
            </span>
          </button>
        </MediaFrame>

        <div className={styles.controls}>
          <button type="button" className={styles.play} onClick={toggle}>
            <Icon name={playing ? 'pause' : 'play'} />
            {playing ? 'Pause the tour' : 'Play the tour'}
          </button>

          <ol
            ref={stepsRef}
            className={styles.steps}
            style={{ '--chapters': tour.length } as CSSProperties}
            role="list"
          >
            {tour.map((item, i) => (
              <li key={item.title}>
                <button
                  type="button"
                  className={styles.step}
                  aria-current={i === chapter ? 'step' : undefined}
                  onClick={() => pick(i)}
                >
                  <span className={styles.progress} aria-hidden="true">
                    <span
                      className={styles.bar}
                      data-state={i < chapter ? 'done' : i === chapter ? 'current' : undefined}
                    />
                  </span>
                  {item.title}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <p className={styles.caption} aria-live={playing ? 'off' : 'polite'}>
          {tour[chapter]!.caption}
        </p>
      </div>
    </section>
  );
}
