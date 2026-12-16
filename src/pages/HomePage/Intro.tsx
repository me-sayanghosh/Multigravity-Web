import { Fragment, useRef, type CSSProperties } from 'react';
import { Reveal } from '@/components/Reveal';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import styles from './Intro.module.css';

const lead = 'MultiGravity is a desktop command center for the Antigravity CLI.';
const rest =
  'It runs many agents at the same time, moves to your next account when one runs out of quota, and keeps each change on its own branch until you approve it.';

const leadWords = lead.split(' ');
const restWords = rest.split(' ');
const total = leadWords.length + restWords.length;

/**
 * One large statement that says what MultiGravity is, in the hero's voice.
 * Its words light up one after another as it scrolls through the screen.
 */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref);

  const words = (list: string[], offset: number) =>
    list.map((word, index) => (
      <Fragment key={index}>
        <span className={styles.word} style={{ '--i': offset + index } as CSSProperties}>
          {word}
        </span>
        {index < list.length - 1 && ' '}
      </Fragment>
    ));

  return (
    <section
      ref={ref}
      className={styles.intro}
      aria-label="What MultiGravity is"
      style={{ '--words': total } as CSSProperties}
    >
      <Reveal className="container">
        <p className={`t-4xl ${styles.statement}`}>
          {words(leadWords, 0)}{' '}
          <span className={styles.muted}>{words(restWords, leadWords.length)}</span>
        </p>
      </Reveal>
    </section>
  );
}
