import type { ChangelogEntry as Entry } from '@/content/changelog';
import styles from './ChangelogEntry.module.css';

const groups = [
  { key: 'added', label: 'Added' },
  { key: 'changed', label: 'Changed' },
  { key: 'fixed', label: 'Fixed' },
] as const;

/** A release's highlight line and its Added / Changed / Fixed lists; empty groups are left out. */
export function ChangelogEntry({ entry }: { entry: Entry }) {
  return (
    <div className={styles.entry}>
      <p className={`t-xl ${styles.highlights}`}>{entry.highlights}</p>
      {groups.map(({ key, label }) =>
        entry[key].length === 0 ? null : (
          // A group, not a region: every release repeats "Added", and landmarks must differ.
          <div
            key={key}
            role="group"
            className={styles.group}
            aria-labelledby={`changes-${entry.version}-${key}`}
          >
            <h3 id={`changes-${entry.version}-${key}`} className={styles.label} data-kind={key}>
              {label}
            </h3>
            <ul className={styles.items}>
              {entry[key].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ),
      )}
    </div>
  );
}
