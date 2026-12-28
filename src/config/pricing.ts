/**
 * The plans in the home page download section, and the Dodo Payments
 * checkout behind the Pro button.
 *
 * MultiGravity Pro is one payment for a lifetime license key. The product is
 * priced at $20 in Dodo; while `launchOffer` is on, every Buy link carries the
 * 50% code, so checkout charges $10; the buyer can type another code instead.
 * Checkout opens as a pop-up over the page (lib/checkout.ts), and Dodo emails
 * the license key.
 *
 * To open checkout, put the product ID from the Dodo dashboard in
 * `checkout.productId`. Until then the button says checkout is not open yet.
 * To end the offer: expire the code in Dodo and set `launchOffer` to false.
 */
export const checkout = {
  /** Dodo product ID (starts with `pdt_`). Empty: checkout is not open yet. */
  productId: 'pdt_0Nv2GiPDUwot9TDrBPewa',
  /** Dodo's hosted checkout (live mode). */
  host: 'https://checkout.dodopayments.com',
  /** The 50% discount code applied to every Buy link while the offer runs. */
  discountCode: 'LAUNCH50',
  launchOffer: true,
  /**
   * Where Dodo sends the buyer after paying, with `status` added. The pop-up
   * stays on the page instead; the hosted checkout and bank pages come here.
   */
  returnPath: '/thanks',
};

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
    /** The regular price, charged once the launch offer ends. */
    regular: 20,
    /** The launch price, while `checkout.launchOffer` is on. */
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

/**
 * Dodo's hosted checkout page for Pro, or null while no product is set. The
 * pop-up is the normal way in; this is where it falls back to.
 * `origin` is where the site runs, for the return address.
 */
export function checkoutUrl(origin: string, source: 'web' | 'app' = 'web'): string | null {
  const productId = checkout.productId.trim();
  if (!productId) return null;
  const url = new URL(`/buy/${encodeURIComponent(productId)}`, checkout.host);
  url.searchParams.set('quantity', '1');
  if (checkout.launchOffer && checkout.discountCode) {
    url.searchParams.set('discountCode', checkout.discountCode);
  }
  url.searchParams.set('redirect_url', `${origin.replace(/\/$/, '')}${checkout.returnPath}`);
  url.searchParams.set('metadata_source', source);
  return url.toString();
}
