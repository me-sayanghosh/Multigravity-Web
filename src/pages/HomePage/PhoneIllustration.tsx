import { Icon } from '@/components/Icon';
import styles from './PhoneIllustration.module.css';

/**
 * Drawn illustration of the mobile companion (not a screenshot: the phone app
 * only shows data once paired with a desktop). One image to assistive tech.
 */
export function PhoneIllustration() {
  return (
    <div
      className={styles.stage}
      role="img"
      aria-label="Illustration: a phone showing an approval request from the Work account, with live output and an end-to-end encrypted badge"
    >
      <div className={styles.phone} aria-hidden="true">
        <div className={styles.notch} />
        <div className={styles.screen}>
          <div className={styles.topbar}>
            <span className={styles.account}>
              <span className={styles.avatar}>W</span>
              Work
            </span>
            <span className={styles.status}>
              <span className={styles.dot} />
              <span className={styles.statusText}>Desktop online</span>
            </span>
          </div>

          <div className={styles.approval}>
            <p className={styles.approvalTitle}>
              <Icon name="shield" size={14} />
              Approval needed
            </p>
            <code className={styles.command}>npm test -- billing</code>
            <div className={styles.buttons}>
              <span className={styles.reject}>Reject</span>
              <span className={styles.approve}>
                <Icon name="check" size={14} />
                Approve
              </span>
            </div>
          </div>

          <div className={styles.output}>
            <p className={styles.outputLabel}>Live output</p>
            <p>Added retry with exponential backoff to chargeCard.</p>
            <p className={styles.faint}>Updated 1 file · +13 −2</p>
            <p className={styles.faint}>Running the billing tests next.</p>
          </div>

          <p className={styles.e2ee}>
            <Icon name="lock" size={12} />
            End-to-end encrypted
          </p>
        </div>
      </div>
    </div>
  );
}
