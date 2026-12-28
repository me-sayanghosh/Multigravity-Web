import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { activationSteps, licenseFacts } from '@/content/license';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useScrollLock } from '@/hooks/useScrollLock';
import type { Outcome } from '@/lib/checkout';
import styles from './PurchaseDialog.module.css';

export type PurchaseDialogProps = {
  outcome: Outcome;
  onClose: () => void;
  onRetry: () => void;
};

function lead(outcome: Outcome): string {
  if (outcome.status === 'failed') {
    return 'Nothing was charged. You can try again, or use another card or UPI app.';
  }
  const to = outcome.email ? ` to ${outcome.email}` : '';
  if (outcome.status === 'processing') {
    return `Your payment is still being confirmed. Dodo Payments emails your license key${to} as soon as it is.`;
  }
  return `Dodo Payments is emailing your license key${to}.`;
}

/**
 * What the buyer sees when the pop-up checkout ends, on the same page: where
 * the key is (their email, never on screen) and how to add it to the app.
 */
export function PurchaseDialog({ outcome, onClose, onRetry }: PurchaseDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useFocusTrap(ref, true);
  const failed = outcome.status === 'failed';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('h2')?.focus();
  }, []);

  return createPortal(
    <div
      role="presentation"
      className={`${styles.backdrop} no-print`}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={ref}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-dialog-title"
        aria-describedby="purchase-dialog-lead"
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
        <h2 id="purchase-dialog-title" className="t-3xl" tabIndex={-1}>
          {failed ? "The payment didn't go through" : 'Thank you for buying MultiGravity Pro'}
        </h2>
        <p id="purchase-dialog-lead" className={styles.lead}>
          {lead(outcome)}
        </p>

        {!failed && (
          <>
            <ol className={styles.steps}>
              {activationSteps.map((step, index) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.number} aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <p className={styles.stepTitle}>{step.title}</p>
                    <p className={styles.stepText}>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className={styles.facts}>
              {licenseFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </>
        )}

        <div className={styles.actions}>
          {failed ? (
            <Button size="lg" onClick={onRetry}>
              Try again
            </Button>
          ) : (
            <Button href="/download" variant="secondary" size="lg">
              Download MultiGravity
            </Button>
          )}
          <Button variant={failed ? 'secondary' : 'primary'} size="lg" onClick={onClose}>
            {failed ? 'Close' : 'Done'}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
