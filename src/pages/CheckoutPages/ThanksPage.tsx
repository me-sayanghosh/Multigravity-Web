import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { CodeBlock } from '@/components/CodeBlock';
import { PageHeader } from '@/components/PageHeader';
import { Seo } from '@/components/Seo';
import { activationSteps, licenseFacts } from '@/content/license';
import styles from './CheckoutPages.module.css';

type Result = { key: string | null; failed: boolean };

/**
 * /thanks: where Dodo Payments sends a buyer after checkout, with
 * `license_key` and `status` in the address. The key is read once and taken
 * out of the address bar, so it is not left in history or shared by accident.
 */
export function ThanksPage() {
  const [params] = useSearchParams();
  const [result] = useState<Result>(() => {
    const status = params.get('status');
    const key = params.get('license_key')?.split(',')[0]?.trim() || null;
    return { key, failed: status !== null && status !== 'succeeded' };
  });

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, []);

  if (result.failed) {
    return (
      <div className={styles.page}>
        <Seo title="Payment not completed" path="/thanks" noindex />
        <PageHeader
          eyebrow="Checkout"
          title="The payment didn't go through"
          lead="Nothing was charged. You can try again, or use another card."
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
          result.key
            ? 'Here is your license key. It is also in your receipt email.'
            : 'Your license key is on its way to your email from Dodo Payments.'
        }
      />
      <div className={`container ${styles.body}`}>
        {result.key && (
          <CodeBlock code={result.key} title="Your license key" copyLabel="license key" />
        )}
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
