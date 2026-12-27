import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { Seo } from '@/components/Seo';
import { checkoutUrl, proCtaLabel } from '@/config/pricing';
import styles from './CheckoutPages.module.css';

/**
 * /buy: one stable address for checkout, which the desktop app opens. It goes
 * straight on to Dodo Payments, so the product and price live only in
 * config/pricing.ts and never need an app update.
 */
export function BuyPage() {
  const [params] = useSearchParams();
  const source = params.get('from') === 'app' ? 'app' : 'web';
  const url = useMemo(() => checkoutUrl(window.location.origin, source), [source]);

  useEffect(() => {
    if (url) window.location.replace(url);
  }, [url]);

  return (
    <div className={styles.page}>
      <Seo title="Buy MultiGravity Pro" path="/buy" noindex />
      {url ? (
        <PageHeader
          eyebrow="Checkout"
          title="Opening secure checkout…"
          lead="Payments are handled by Dodo Payments."
        >
          <Button href={url} newTab={false} size="lg">
            {proCtaLabel()}
          </Button>
        </PageHeader>
      ) : (
        <PageHeader
          eyebrow="Checkout"
          title="Checkout is not open yet"
          lead="MultiGravity Pro is coming soon. Until then, every feature is free for 48 hours."
        >
          <Button href="/download" size="lg">
            Download MultiGravity
          </Button>
        </PageHeader>
      )}
    </div>
  );
}
