import { useRef, type CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/Icon';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import styles from './IconArc.module.css';

/** Tools along the arc, left to right. The middle one is the highlighted chip. */
const chips: IconName[] = [
  'copy',
  'download',
  'lock',
  'branch',
  'terminal',
  'check',
  'shield',
  'play',
  'github',
  'arrow-up-right',
  'phone',
  'branch',
  'terminal',
  'copy',
  'check',
];

const HIGHLIGHT = Math.floor(chips.length / 2);

/**
 * A row of tool chips on the rim of a large wheel, between the showcase and
 * the intro. The wheel turns as the page scrolls past. Purely decorative.
 */
export function IconArc() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { restingValue: 0.5 });

  return (
    <div ref={ref} className={`no-print ${styles.arc}`} aria-hidden="true">
      <div className={styles.wheel}>
        {chips.map((name, index) => (
          <span
            key={index}
            className={styles.chip}
            data-highlight={index === HIGHLIGHT || undefined}
            style={{ '--slot': index - HIGHLIGHT } as CSSProperties}
          >
            <Icon name={name} size={18} />
          </span>
        ))}
      </div>
    </div>
  );
}
