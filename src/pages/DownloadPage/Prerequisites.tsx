import { Icon } from '@/components/Icon';
import { prerequisites } from '@/content/prerequisites';
import styles from './Prerequisites.module.css';

/** What every OS needs before the first launch. */
export function Prerequisites() {
  return (
    <section className={`container ${styles.prerequisites}`} aria-labelledby="prerequisites-title">
      <div className={styles.head}>
        <h2 id="prerequisites-title" className="t-4xl">
          Before you start
        </h2>
        <p className={`t-lg ${styles.lead}`}>The same on macOS, Windows and Linux.</p>
      </div>
      <ul className={styles.list} role="list">
        {prerequisites.map((item) => (
          <li key={item.title} className={styles.item}>
            <span className={styles.icon}>
              <Icon name={item.icon} />
            </span>
            <h3 className="t-lg">{item.title}</h3>
            <p className={styles.description}>{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
