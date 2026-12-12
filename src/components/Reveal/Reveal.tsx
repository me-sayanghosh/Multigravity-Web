import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';
import styles from './Reveal.module.css';

export type RevealProps = {
  children: ReactNode;
  /** Delay in ms, to stagger siblings. */
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'section';
};

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const inView = useInView(ref);

  return (
    <Tag
      ref={ref}
      className={[styles.reveal, className].filter(Boolean).join(' ')}
      data-reveal=""
      data-in-view={inView || undefined}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
