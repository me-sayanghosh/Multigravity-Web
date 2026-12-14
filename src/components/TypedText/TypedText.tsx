import { useEffect, useState } from 'react';
import styles from './TypedText.module.css';

export type TypedTextProps = {
  text: string;
  /** Wait before the first character, in ms. */
  startDelay?: number;
  /** Average time per character, in ms. */
  speed?: number;
  className?: string;
};

/**
 * Types `text` out one character at a time behind a caret, which blinks
 * briefly once the line is done and then fades away.
 *
 * Screen readers get the whole text at once from a visually hidden copy; the
 * typed copy is aria-hidden. The not-yet-typed characters are rendered but
 * invisible, so the line keeps its final size and wrapping from the start and
 * nothing below it shifts. With reduced motion the text is shown whole.
 */
export function TypedText({ text, startDelay = 300, speed = 48, className }: TypedTextProps) {
  const [count, setCount] = useState(() => (prefersReducedMotion() ? text.length : 0));
  const done = count >= text.length;

  useEffect(() => {
    if (done) return;
    // A little jitter so it reads as typed rather than metered; spaces are quicker.
    const char = text[count];
    const delay =
      count === 0 ? startDelay : char === ' ' ? speed * 0.5 : speed * (0.6 + Math.random() * 0.8);
    const timer = window.setTimeout(() => setCount((value) => value + 1), delay);
    return () => window.clearTimeout(timer);
  }, [count, done, text, speed, startDelay]);

  return (
    <span className={[styles.root, className].filter(Boolean).join(' ')}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" data-done={done || undefined} className={styles.typed}>
        {text.slice(0, count)}
        <span className={styles.caret} />
        <span className={styles.ghost}>{text.slice(count)}</span>
      </span>
    </span>
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
