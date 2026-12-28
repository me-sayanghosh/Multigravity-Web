import { useCallback, useState } from 'react';
import { startCheckout, type Outcome, type Source } from '@/lib/checkout';

/**
 * Opens the pop-up checkout and holds what came of it, for a dialog to show.
 * `busy` is true while the checkout is being prepared.
 */
export function useCheckout(source: Source) {
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const buy = useCallback(async () => {
    setOutcome(null);
    setBusy(true);
    const result = await startCheckout(source, { onOutcome: setOutcome });
    // When it left for the hosted page, the button stays busy until the page goes.
    if (result === 'opened') setBusy(false);
  }, [source]);

  const dismiss = useCallback(() => setOutcome(null), []);

  return { buy, busy, outcome, dismiss };
}
