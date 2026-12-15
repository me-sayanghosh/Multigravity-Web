import { PhoneIllustration } from '@/components/PhoneIllustration';
import { Section } from '@/components/Section';
import styles from './MobileCompanion.module.css';

const steps = [
  'In MultiGravity, open Accounts & Settings → Remote Mobile Access, then connect your relay or a direct Tailscale address.',
  'Click Pair Mobile Device to show a single-use QR code.',
  'Scan it with your phone’s camera. The companion opens in the browser; add it to your home screen.',
  'Set a PIN (and optionally a passkey) to unlock it.',
];

/** The phone companion: nothing to download, paired from the desktop app. */
export function MobileCompanion() {
  return (
    <Section tone="inverse" inset aria-labelledby="mobile-title" className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Mobile companion · Coming soon</p>
          <h2 id="mobile-title" className="t-4xl">
            On your phone, nothing to install
          </h2>
          <p className={`t-lg ${styles.lead}`}>
            Watch progress and approve or reject actions from anywhere. The companion is a web app
            you pair with your desktop by QR code, with end-to-end encryption between the two. The
            relay it connects through is not public yet; once it is, this is all it takes.
          </p>
          <ol className={styles.steps}>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className={styles.media}>
          <PhoneIllustration />
        </div>
      </div>
    </Section>
  );
}
