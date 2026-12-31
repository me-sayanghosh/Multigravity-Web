/**
 * POST /api/checkout: makes a Dodo Payments checkout session for MultiGravity
 * Pro and returns its URL, which the page opens in Dodo's pop-up checkout.
 *
 * Runs as a Cloudflare Pages Function (see functions/api/checkout.ts). The Dodo
 * API key is the Pages secret DODO_API_KEY: it never reaches the browser, and
 * the browser can only pick one of our plans, not a product, a price or a code.
 */
import { checkout, productFor, type Plan } from '../config/pricing';

export interface CheckoutEnv {
  /** Secret Dodo API key (live mode). */
  DODO_API_KEY?: string;
}

/** Dodo's live API. Test-mode keys are refused here, so they can't sell anything. */
export const DODO_API = 'https://live.dodopayments.com';

const SOURCES = new Set(['web', 'app']);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** The session request Dodo gets: one Pro at its Dodo price, with the discount-code box. */
export function sessionRequest(origin: string, source: string, plan: Plan = 'lifetime') {
  return {
    product_cart: [{ product_id: productFor(plan), quantity: 1 }],
    return_url: `${origin}${checkout.returnPath}`,
    // The buyer can type a different code (a gift or a 100% test code).
    feature_flags: { allow_discount_code: true },
    metadata: { source },
  };
}

/** True for a Dodo checkout session URL, the only thing passed back to the page. */
export function isSessionUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname === new URL(checkout.host).hostname &&
      /^\/session\/cks_[A-Za-z0-9_-]{21}$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export async function handleCheckout(
  request: Request,
  env: CheckoutEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  // Only this site's own pages may ask (a browser always sends Origin on POST).
  const origin = new URL(request.url).origin;
  if (request.headers.get('Origin') !== origin) {
    return json({ error: 'forbidden' }, 403);
  }
  const key = env.DODO_API_KEY?.trim();

  let source = 'web';
  let plan: Plan = 'lifetime';
  try {
    const body = (await request.json()) as { source?: unknown; plan?: unknown };
    if (typeof body.source === 'string' && SOURCES.has(body.source)) source = body.source;
    if (body.plan === 'monthly') plan = 'monthly';
  } catch {
    // No body or not JSON: a purchase from the website.
  }
  if (!key || !productFor(plan)) {
    return json({ error: 'not_configured' }, 503);
  }

  let answer: Response;
  try {
    answer = await fetchImpl(`${DODO_API}/checkouts`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(sessionRequest(origin, source, plan)),
    });
  } catch {
    return json({ error: 'unreachable' }, 502);
  }
  if (!answer.ok) {
    // Dodo's own message may name account details: keep it out of the reply.
    console.error(`Dodo refused the checkout session: HTTP ${answer.status}`);
    return json({ error: 'refused' }, 502);
  }
  const session = (await answer.json().catch(() => null)) as { checkout_url?: unknown } | null;
  if (!isSessionUrl(session?.checkout_url)) {
    return json({ error: 'bad_answer' }, 502);
  }
  return json({ checkoutUrl: session.checkout_url });
}
