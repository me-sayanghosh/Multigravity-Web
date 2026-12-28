import { afterEach, describe, expect, it } from 'vitest';
import { checkout, checkoutUrl, proCtaLabel, proPrice } from './pricing';

const saved = { ...checkout };

afterEach(() => {
  Object.assign(checkout, saved);
});

describe('Pro pricing and checkout', () => {
  it('sells $20 Pro for $10 while the launch offer runs', () => {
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

  it('builds the Dodo link with the code, the return page and where it came from', () => {
    checkout.productId = 'pdt_123';
    const url = new URL(checkoutUrl('https://multigravity.space/', 'app')!);
    expect(url.origin + url.pathname).toBe('https://checkout.dodopayments.com/buy/pdt_123');
    expect(url.searchParams.get('quantity')).toBe('1');
    expect(url.searchParams.get('discountCode')).toBe('LAUNCH50');
    // The buyer can still type another code.
    expect(url.searchParams.has('showDiscounts')).toBe(false);
    expect(url.searchParams.get('redirect_url')).toBe('https://multigravity.space/thanks');
    expect(url.searchParams.get('metadata_source')).toBe('app');
  });

  it('leaves the code off once the offer ends', () => {
    checkout.productId = 'pdt_123';
    checkout.launchOffer = false;
    const url = new URL(checkoutUrl('https://multigravity.space')!);
    expect(url.searchParams.has('discountCode')).toBe(false);
  });
});
