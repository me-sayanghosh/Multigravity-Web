/**
 * Plans shown in the home page download section.
 *
 * FRONT END ONLY: nothing here is connected to a checkout or a licence
 * service, and the app does not enforce the 48-hour limit yet. Change the
 * numbers and lists in this file; the section reads everything from it.
 */
export type Billing = 'monthly' | 'once';

export type BillingPlan = {
  amount: number;
  /** The usual price, shown struck through next to `amount` when there is one. */
  was?: number;
  per: string;
  note: string;
};

export const pricing = {
  free: {
    name: 'Free',
    price: 0,
    per: 'for 48 hours',
    note: 'Every feature is on for 48 hours. Then it expires and you need Pro to keep going.',
    features: [
      'Parallel agents, each in its own profile and git worktree',
      'Failover between your accounts',
      'Diff review and approvals',
      'Task queues and automations',
    ],
  },
  pro: {
    name: 'MultiGravity Pro',
    prices: {
      monthly: { amount: 3, per: 'a month', note: 'Cancel anytime from the receipt email.' },
      once: {
        amount: 19,
        was: 39,
        per: 'once',
        note: 'Pay once. Every update for the life of the app.',
      },
    } satisfies Record<Billing, BillingPlan>,
    features: [
      'No 48-hour limit',
      'Unlimited accounts',
      'Automatic failover between accounts',
      'Task queues and automations',
      'Priority support',
      'Everything in Free',
    ],
  },
};

/** "Get Pro for $3 a month" / "Get Pro for $19 once". */
export function proCtaLabel(billing: Billing): string {
  const { amount, per } = pricing.pro.prices[billing];
  return `Get Pro for $${amount} ${per}`;
}

/** Whole dollars saved against the struck-through price, or null when there is none. */
export function savings(plan: BillingPlan): number | null {
  return plan.was !== undefined && plan.was > plan.amount ? plan.was - plan.amount : null;
}
