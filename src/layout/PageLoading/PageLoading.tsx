import styles from './PageLoading.module.css';

/**
 * Shown while a page's code loads. It keeps the space so the footer does not
 * jump, and the spinner only fades in if loading takes a moment.
 */
export function PageLoading() {
  return (
    <div className={styles.loading} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span className="visually-hidden">Loading page…</span>
    </div>
  );
}
