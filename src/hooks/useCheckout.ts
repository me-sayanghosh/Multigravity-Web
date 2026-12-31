import { useCallback, useRef, useState } from 'react';
import type { Plan } from '@/config/pricing';
import { startCheckout, type Outcome, type Source } from '@/lib/checkout';

/**
 * Opens the pop-up checkout and holds what came of it, for a dialog to show.
 * `busy` is true while the checkout is being prepared. Without a plan, `buy`
 * opens the last one again, for a retry.
 */
export function useCheckout(source: Source) {
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const last = useRef<Plan>('lifetime');

  const buy = useCallback(
    async (plan?: Plan) => {
      last.current = plan ?? last.current;
      setOutcome(null);
      setBusy(true);
      const result = await startCheckout(source, { onOutcome: setOutcome }, last.current);
      // When it left for the hosted page, the button stays busy until the page goes.
      if (result === 'opened') setBusy(false);
    },
    [source],
  );

  const dismiss = useCallback(() => setOutcome(null), []);

  return { buy, busy, outcome, dismiss };
}
