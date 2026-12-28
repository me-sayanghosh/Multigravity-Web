import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { Seo } from '@/components/Seo';
import { activationSteps, licenseFacts } from '@/content/license';
import styles from './CheckoutPages.module.css';

type Result = 'succeeded' | 'processing' | 'failed';

function readStatus(status: string | null): Result {
  if (status === null || status === 'succeeded') return 'succeeded';
  if (status === 'processing' || status === 'requires_capture') return 'processing';
  return 'failed';
}

/**
 * /thanks: where Dodo Payments sends a buyer who paid on its hosted checkout
 * or a bank page (the pop-up checkout shows the same in a dialog instead).
 * Dodo adds the buyer's email and license key to the address; this page shows
 * neither, since the key arrives by email, and wipes them from the address bar
 * so they are not left in history or shared by accident.
 */
export function ThanksPage() {
  const [params] = useSearchParams();
  const [result] = useState<Result>(() => readStatus(params.get('status')));

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, []);

  if (result === 'failed') {
    return (
      <div className={styles.page}>
        <Seo title="Payment not completed" path="/thanks" noindex />
        <PageHeader
          eyebrow="Checkout"
          title="The payment didn't go through"
          lead="Nothing was charged. You can try again, or use another card or UPI app."
        >
          <Button href="/buy" size="lg">
            Try again
          </Button>
        </PageHeader>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Seo title="Thank you" path="/thanks" noindex />
      <PageHeader
        eyebrow="MultiGravity Pro"
        title="Thank you for buying MultiGravity Pro"
        lead={
          result === 'processing'
            ? 'Your payment is still being confirmed. Dodo Payments emails your license key as soon as it is.'
            : 'Dodo Payments is emailing your license key with your receipt.'
        }
      />
      <div className={`container ${styles.body}`}>
        <h2 className="t-2xl">Add it to MultiGravity</h2>
        <ol className={styles.steps}>
          {activationSteps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <span>{step.body}</span>
            </li>
          ))}
        </ol>
        <ul className={styles.facts}>
          {licenseFacts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Button href="/download" variant="secondary" size="lg">
            Download MultiGravity
          </Button>
        </div>
      </div>
    </div>
  );
}
