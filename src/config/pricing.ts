/**
 * The plans in the home page download section, and the Dodo Payments
 * checkout behind the Pro button.
 *
 * MultiGravity Pro is one payment for a lifetime license key. Dodo charges
 * $10, the product's price there. The site shows the regular $20 struck
 * through while `launchOffer` is on; that is display only. Checkout opens as a
 * pop-up over the page (lib/checkout.ts) with no code applied, so the buyer
 * can type any discount code made in Dodo. Dodo emails the license key.
 *
 * To open checkout, put the product ID from the Dodo dashboard in
 * `checkout.productId`. Until then the button says checkout is not open yet.
 * To sell a monthly plan too: make a subscription product in Dodo with the same
 * license key entitlement, then set `checkout.monthlyProductId` and
 * `pricing.monthly.price`. Until then the site does not mention it.
 * A new product also goes in PRODUCTS in server/license.ts, or its keys won't
 * activate.
 * To end the offer: set the price in Dodo to $20 and `launchOffer` to false.
 */
export const checkout = {
  /** Dodo product ID (starts with `pdt_`). Empty: checkout is not open yet. */
  productId: 'pdt_0Nv2GiPDUwot9TDrBPewa',
  /** Dodo product ID of the monthly subscription. Empty: it is not sold. */
  monthlyProductId: '',
  /** Dodo's hosted checkout (live mode). */
  host: 'https://checkout.dodopayments.com',
  /** Show the regular price struck through and "Limited-time offer". */
  launchOffer: true,
  /**
   * Where Dodo sends the buyer after paying, with `status` added. The pop-up
   * stays on the page instead; the hosted checkout and bank pages come here.
   */
  returnPath: '/thanks',
};

export type Plan = 'lifetime' | 'monthly';

/** The Dodo product behind a plan; empty when it is not sold. */
export function productFor(plan: Plan): string {
  return (plan === 'monthly' ? checkout.monthlyProductId : checkout.productId).trim();
}

export const pricing = {
  free: {
    name: 'Free',
    price: 0,
    per: 'for 48 hours',
    note: 'Every feature is on for 48 hours. Then it expires and you need Pro to keep going.',
    features: [
      'Parallel agents, each in its own git worktree',
      'Failover between your accounts',
      'Diff review and approvals',
      'Task queues and automations',
    ],
  },
  pro: {
    name: 'MultiGravity Pro',
    /** The regular price, shown struck through while the offer runs. */
    regular: 20,
    /** What Dodo charges while `checkout.launchOffer` is on. Keep it equal to the price in Dodo. */
    offer: 10,
    per: 'once',
    offerLabel: 'Limited-time offer',
    note: 'Pay once for a lifetime license key. Every update for the life of the app.',
    features: [
      'No 48-hour limit',
      'Unlimited accounts',
      'Automatic failover between accounts',
      'Task queues and automations',
      'Up to 3 of your computers',
      'Everything in Free',
    ],
  },
  /** Shown only while `checkout.monthlyProductId` is set. Keep it equal to the price in Dodo. */
  monthly: { price: 0 },
};

/** What Pro costs today: the offer price while it runs, otherwise the regular one. */
export function proPrice(): { amount: number; was: number | null; percentOff: number | null } {
  const { regular, offer } = pricing.pro;
  if (!checkout.launchOffer || offer >= regular) {
    return { amount: regular, was: null, percentOff: null };
  }
  return { amount: offer, was: regular, percentOff: Math.round((1 - offer / regular) * 100) };
}

/** "Get Pro for $10". */
export function proCtaLabel(): string {
  return `Get Pro for $${proPrice().amount}`;
}

/** "Or $5 a month", or null while no monthly plan is sold. */
export function monthlyCtaLabel(): string | null {
  return productFor('monthly') ? `Or $${pricing.monthly.price} a month` : null;
}

/**
 * Dodo's hosted checkout page for Pro, or null while no product is set. The
 * pop-up is the normal way in; this is where it falls back to.
 * `origin` is where the site runs, for the return address.
 */
export function checkoutUrl(
  origin: string,
  source: 'web' | 'app' = 'web',
  plan: Plan = 'lifetime',
): string | null {
  const productId = productFor(plan);
  if (!productId) return null;
  const url = new URL(`/buy/${encodeURIComponent(productId)}`, checkout.host);
  url.searchParams.set('quantity', '1');
  url.searchParams.set('redirect_url', `${origin.replace(/\/$/, '')}${checkout.returnPath}`);
  url.searchParams.set('metadata_source', source);
  return url.toString();
}
