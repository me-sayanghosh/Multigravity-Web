/**
 * Dodo Payments' pop-up checkout. The page asks /api/checkout for a session,
 * opens it over the page, and stays on the page when the payment ends: the
 * outcome comes back as an event, and the license key goes to the buyer's
 * email from Dodo Payments.
 *
 * If no session can be made (the API key is not set yet, or Dodo is down), the
 * buyer goes to Dodo's hosted checkout page instead, so a sale is never lost.
 */
import type { DodoPayments } from 'dodopayments-checkout';
import { checkout, checkoutUrl, type Plan } from '@/config/pricing';

export type Source = 'web' | 'app';

export type Outcome =
  | { status: 'succeeded'; email: string | null }
  | { status: 'processing'; email: string | null }
  | { status: 'failed' };

type Sdk = typeof DodoPayments;
type CheckoutEvent = { event_type: string; data?: Record<string, unknown> };

let sdk: Promise<Sdk> | null = null;
let listener: ((outcome: Outcome) => void) | null = null;
let onClosed: (() => void) | null = null;
let told = false;

/** The first URL-looking string anywhere in an event's data. */
export function findUrl(value: unknown, depth = 0): string | null {
  if (depth > 4 || value == null) return null;
  if (typeof value === 'string') {
    return /^https?:\/\//.test(value) ? value : null;
  }
  if (typeof value === 'object') {
    for (const item of Object.values(value as Record<string, unknown>)) {
      const found = findUrl(item, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

/** The outcome in a return address (`/thanks?status=…&email=…`), or null if it is not one. */
export function outcomeFromUrl(raw: string, origin: string): Outcome | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.origin !== origin || url.pathname !== checkout.returnPath) return null;
  const status = url.searchParams.get('status');
  const email = url.searchParams.get('email');
  if (status === 'succeeded') return { status: 'succeeded', email };
  if (status === 'processing' || status === 'requires_capture') {
    return { status: 'processing', email };
  }
  return { status: 'failed' };
}

function tell(outcome: Outcome) {
  told = true;
  listener?.(outcome);
}

function handle(event: CheckoutEvent, close: () => void) {
  const data = event.data ?? {};
  switch (event.event_type) {
    case 'checkout.status': {
      const message = (data.message ?? data) as { status?: unknown };
      if (message.status === 'succeeded' && !told) tell({ status: 'succeeded', email: null });
      break;
    }
    case 'checkout.redirect_requested': {
      const target = findUrl(data);
      if (!target) break;
      const outcome = outcomeFromUrl(target, window.location.origin);
      if (outcome) {
        tell(outcome);
        close();
      } else {
        // A bank or 3-D Secure page: it has to take the whole window.
        if (target.startsWith('https://')) window.location.assign(target);
      }
      break;
    }
    case 'checkout.closed':
      onClosed?.();
      break;
  }
}

function loadSdk(): Promise<Sdk> {
  sdk ??= import('dodopayments-checkout').then(({ DodoPayments }) => {
    DodoPayments.Initialize({
      mode: 'live',
      displayType: 'overlay',
      onEvent: (event) => handle(event, () => DodoPayments.Checkout.close()),
    });
    return DodoPayments;
  });
  return sdk;
}

/** The hosted checkout page, for when the pop-up can't open. */
function hostedCheckout(source: Source, plan: Plan): string | null {
  return checkoutUrl(window.location.origin, source, plan);
}

/**
 * Opens checkout over the page. Resolves `opened` once the pop-up is up, or
 * `left` when the buyer was sent to the hosted page instead.
 */
export async function startCheckout(
  source: Source,
  events: { onOutcome: (outcome: Outcome) => void; onClosed?: () => void },
  plan: Plan = 'lifetime',
): Promise<'opened' | 'left'> {
  listener = events.onOutcome;
  onClosed = events.onClosed ?? null;
  told = false;
  try {
    const [answer, dodo] = await Promise.all([
      fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, plan }),
      }),
      loadSdk(),
    ]);
    const body = (await answer.json().catch(() => null)) as { checkoutUrl?: unknown } | null;
    if (!answer.ok || typeof body?.checkoutUrl !== 'string') throw new Error('no session');
    if (dodo.Checkout.isOpen()) dodo.Checkout.close();
    dodo.Checkout.open({
      checkoutUrl: body.checkoutUrl,
      options: { manualRedirect: true },
    });
    return 'opened';
  } catch {
    const url = hostedCheckout(source, plan);
    if (url) window.location.assign(url);
    return 'left';
  }
}
