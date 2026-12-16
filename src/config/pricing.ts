/**
 * Plans shown in the home page download section.
 *
 * FRONT END ONLY: the Pro prices and feature lists are placeholders, and
 * nothing here is connected to a checkout or a licence service yet. Change the
 * numbers and lists in this file; the section reads everything from it.
 */
export type Billing = 'monthly' | 'once';

type BillingPlan = { amount: number; per: string; note: string };

export const pricing = {
  free: {
    name: 'Free',
    price: 0,
    note: 'Not a trial. Keep it as long as you like.',
    features: [
      'Up to 3 accounts',
      'Parallel agents, each in its own profile and git worktree',
      'Diff review and approvals',
      'Automatic updates',
    ],
  },
  pro: {
    name: 'MultiGravity Pro',
    prices: {
      monthly: { amount: 3, per: 'a month', note: 'Cancel anytime from the receipt email.' },
      once: { amount: 20, per: 'once', note: 'Pay once. Every update for the life of the app.' },
    } satisfies Record<Billing, BillingPlan>,
    features: [
      'Unlimited accounts',
      'Mobile companion with push approvals',
      'Automatic failover between accounts',
      'Task queues and automations',
      'Priority support',
      'Everything in Free',
    ],
  },
};

/** "Get Pro for $9 a month" / "Get Pro for $79 once". */
export function proCtaLabel(billing: Billing): string {
  const { amount, per } = pricing.pro.prices[billing];
  return `Get Pro for $${amount} ${per}`;
}
