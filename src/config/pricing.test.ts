import { afterEach, describe, expect, it } from 'vitest';
import { checkout, checkoutUrl, monthlyCtaLabel, pricing, proCtaLabel, proPrice } from './pricing';

const saved = { ...checkout };
const savedMonthly = pricing.monthly.price;

afterEach(() => {
  Object.assign(checkout, saved);
  pricing.monthly.price = savedMonthly;
});

describe('Pro pricing and checkout', () => {
  it('shows $20 struck through and charges $10 while the launch offer runs', () => {
    expect(proPrice()).toEqual({ amount: 10, was: 20, percentOff: 50 });
    expect(proCtaLabel()).toBe('Get Pro for $10');
  });

  it('charges the full $20 once the offer ends', () => {
    checkout.launchOffer = false;
    expect(proPrice()).toEqual({ amount: 20, was: null, percentOff: null });
    expect(proCtaLabel()).toBe('Get Pro for $20');
  });

  it('has no checkout link until a product is set', () => {
    checkout.productId = '';
    expect(checkoutUrl('https://multigravity.space')).toBeNull();
  });

  it('builds the Dodo link with no code applied, the return page and where it came from', () => {
    checkout.productId = 'pdt_123';
    const url = new URL(checkoutUrl('https://multigravity.space/', 'app')!);
    expect(url.origin + url.pathname).toBe('https://checkout.dodopayments.com/buy/pdt_123');
    expect(url.searchParams.get('quantity')).toBe('1');
    // No code is applied, so Dodo shows its discount-code box for any code.
    expect(url.searchParams.has('discountCode')).toBe(false);
    expect(url.searchParams.has('showDiscounts')).toBe(false);
    expect(url.searchParams.get('redirect_url')).toBe('https://multigravity.space/thanks');
    expect(url.searchParams.get('metadata_source')).toBe('app');
  });

  it('offers a monthly plan only once it has a product', () => {
    checkout.monthlyProductId = '';
    expect(monthlyCtaLabel()).toBeNull();
    expect(checkoutUrl('https://multigravity.space', 'web', 'monthly')).toBeNull();
    checkout.monthlyProductId = 'pdt_month';
    pricing.monthly.price = 5;
    expect(monthlyCtaLabel()).toBe('Or $5 a month');
    expect(checkoutUrl('https://multigravity.space', 'web', 'monthly')).toContain('/buy/pdt_month');
  });
});
