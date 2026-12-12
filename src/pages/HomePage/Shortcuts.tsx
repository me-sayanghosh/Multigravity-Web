import { SectionHeading } from '@/components/SectionHeading';
import { shortcuts } from '@/content/features';
import { usePlatform } from '@/hooks/usePlatform';
import { formatShortcut } from '@/lib/formatShortcut';
import styles from './Shortcuts.module.css';

/** Power-user strip: the most useful keyboard shortcuts, in the visitor's notation. */
export function Shortcuts() {
  const { os } = usePlatform();

  return (
    <section className={styles.shortcuts} aria-labelledby="shortcuts-title">
      <div className="container">
        <SectionHeading
          id="shortcuts-title"
          eyebrow="Power users"
          title="Made for the keyboard"
          size="md"
          lead="Switch accounts, review diffs and answer approvals without reaching for the mouse."
        />
        <dl className={styles.list}>
          {shortcuts.map((shortcut) => (
            <div key={shortcut.keys} className={styles.item}>
              <dt className={styles.keys}>
                {formatShortcut(shortcut.keys, os).map((key, i) =>
                  key === 'or' ? (
                    <span key={i} className={styles.or}>
                      or
                    </span>
                  ) : (
                    <kbd key={i} className={styles.kbd}>
                      {key}
                    </kbd>
                  ),
                )}
              </dt>
              <dd className={styles.action}>{shortcut.action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
