import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import styles from './Accordion.module.css';

export type AccordionItem = {
  id: string;
  title: ReactNode;
  content: ReactNode;
};

export type AccordionProps = {
  items: AccordionItem[];
  /** Only one item open at a time (uses the native <details name> grouping). */
  exclusive?: boolean;
  /** Ids of items open on first render. */
  defaultOpen?: string[];
  className?: string;
};

/**
 * Disclosure list built on native <details>/<summary>, so it works without
 * JavaScript, is keyboard accessible, and is found by in-page search.
 */
export function Accordion({
  items,
  exclusive = false,
  defaultOpen = [],
  className,
}: AccordionProps) {
  const group = `accordion-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className={[styles.accordion, className].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <details
          key={item.id}
          className={styles.item}
          name={exclusive ? group : undefined}
          open={defaultOpen.includes(item.id) || undefined}
        >
          <summary className={styles.summary}>
            <span className={styles.title}>{item.title}</span>
            <span className={styles.chevron} aria-hidden="true">
              <Icon name="chevron-down" size={20} />
            </span>
          </summary>
          <div className={styles.content}>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
