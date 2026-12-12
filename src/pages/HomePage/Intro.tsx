import { Reveal } from '@/components/Reveal';
import styles from './Intro.module.css';

/** One large statement that says what MultiGravity is, in the hero's voice. */
export function Intro() {
  return (
    <section className={styles.intro} aria-label="What MultiGravity is">
      <Reveal className="container">
        <p className={`t-4xl ${styles.statement}`}>
          MultiGravity is a desktop command center for the Antigravity CLI.{' '}
          <span className={styles.muted}>
            It runs agents on every account you own at the same time, never shares a token, and
            keeps each change on its own branch until you approve it.
          </span>
        </p>
      </Reveal>
    </section>
  );
}
