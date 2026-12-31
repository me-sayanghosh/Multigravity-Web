import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { PurchaseDialog } from '@/components/PurchaseDialog';
import { Seo } from '@/components/Seo';
import { checkout, monthlyCtaLabel, proCtaLabel } from '@/config/pricing';
import { useCheckout } from '@/hooks/useCheckout';
import styles from './CheckoutPages.module.css';

/**
 * /buy: one stable address for checkout, which the desktop app opens. Dodo's
 * pop-up checkout opens over this page straight away; the product and price
 * live only in config/pricing.ts and never need an app update.
 */
export function BuyPage() {
  const [params] = useSearchParams();
  const source = params.get('from') === 'app' ? 'app' : 'web';
  const { buy, busy, outcome, dismiss } = useCheckout(source);
  const started = useRef(false);
  const open = Boolean(checkout.productId);
  const monthly = monthlyCtaLabel();
  const plan = monthly && params.get('plan') === 'monthly' ? 'monthly' : 'lifetime';

  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    void buy(plan);
  }, [open, buy, plan]);

  return (
    <div className={styles.page}>
      <Seo title="Buy MultiGravity Pro" path="/buy" noindex />
      {open ? (
        <PageHeader
          eyebrow="Checkout"
          title="MultiGravity Pro"
          lead="Pay once for a lifetime license key, on up to 3 of your computers. Payments are handled by Dodo Payments, and your key arrives by email."
        >
          <Button
            size="lg"
            aria-haspopup="dialog"
            disabled={busy}
            onClick={() => void buy('lifetime')}
          >
            {busy ? 'Opening checkout…' : proCtaLabel()}
          </Button>
          {monthly && (
            <Button
              variant="ghost"
              size="lg"
              aria-haspopup="dialog"
              disabled={busy}
              onClick={() => void buy('monthly')}
            >
              {monthly}
            </Button>
          )}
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
      {outcome && <PurchaseDialog outcome={outcome} onClose={dismiss} onRetry={() => void buy()} />}
    </div>
  );
}
