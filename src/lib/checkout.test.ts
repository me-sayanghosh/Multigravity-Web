import { afterEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => {
  const state: { onEvent?: (e: { event_type: string; data?: Record<string, unknown> }) => void } =
    {};
  return {
    state,
    DodoPayments: {
      Initialize: vi.fn((config: { onEvent: (typeof state)['onEvent'] }) => {
        state.onEvent = config.onEvent;
      }),
      Checkout: { open: vi.fn(), close: vi.fn(), isOpen: vi.fn(() => false) },
    },
  };
});
vi.mock('dodopayments-checkout', () => ({ DodoPayments: sdk.DodoPayments }));

import { findUrl, outcomeFromUrl, startCheckout } from './checkout';

const SITE = window.location.origin;
const SESSION = 'https://checkout.dodopayments.com/session/cks_0Nv2KTLTlei0nN9LQpMLM';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sdk.DodoPayments.Checkout.open.mockClear();
  sdk.DodoPayments.Checkout.close.mockClear();
});

describe('reading what checkout sends back', () => {
  it('finds the address in any shape of event data', () => {
    expect(findUrl({ message: { redirect_to: `${SITE}/thanks?status=succeeded` } })).toBe(
      `${SITE}/thanks?status=succeeded`,
    );
    expect(findUrl({ url: 'https://bank.example/3ds' })).toBe('https://bank.example/3ds');
    expect(findUrl({ message: 'not a url' })).toBeNull();
  });

  it('reads the outcome from our return address only', () => {
    expect(
      outcomeFromUrl(`${SITE}/thanks?status=succeeded&email=a%40b.co&license_key=K`, SITE),
    ).toEqual({
      status: 'succeeded',
      email: 'a@b.co',
    });
    expect(outcomeFromUrl(`${SITE}/thanks?status=processing`, SITE)).toEqual({
      status: 'processing',
      email: null,
    });
    expect(outcomeFromUrl(`${SITE}/thanks?status=failed`, SITE)).toEqual({ status: 'failed' });
    expect(outcomeFromUrl('https://bank.example/thanks?status=succeeded', SITE)).toBeNull();
    expect(outcomeFromUrl(`${SITE}/other`, SITE)).toBeNull();
  });
});

describe('startCheckout', () => {
  it('opens the session in the pop-up and reports the outcome without leaving the page', async () => {
    const fetchMock = vi.fn(async () => Response.json({ checkoutUrl: SESSION }));
    vi.stubGlobal('fetch', fetchMock);
    const onOutcome = vi.fn();

    expect(await startCheckout('app', { onOutcome })).toBe('opened');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/checkout',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ source: 'app', plan: 'lifetime' }),
      }),
    );
    expect(sdk.DodoPayments.Initialize).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'live', displayType: 'overlay' }),
    );
    expect(sdk.DodoPayments.Checkout.open).toHaveBeenCalledWith({
      checkoutUrl: SESSION,
      options: { manualRedirect: true },
    });

    sdk.state.onEvent?.({
      event_type: 'checkout.redirect_requested',
      data: { message: { redirect_to: `${SITE}/thanks?status=succeeded&email=a%40b.co` } },
    });
    expect(onOutcome).toHaveBeenLastCalledWith({ status: 'succeeded', email: 'a@b.co' });
    expect(sdk.DodoPayments.Checkout.close).toHaveBeenCalled();
  });

  it('sends a bank page to the whole window', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ checkoutUrl: SESSION })),
    );
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, assign });
    await startCheckout('web', { onOutcome: vi.fn() });
    sdk.state.onEvent?.({
      event_type: 'checkout.redirect_requested',
      data: { message: { redirect_to: 'https://bank.example/3ds' } },
    });
    expect(assign).toHaveBeenCalledWith('https://bank.example/3ds');
    // Never over an open connection, where a payment page could be swapped.
    sdk.state.onEvent?.({
      event_type: 'checkout.redirect_requested',
      data: { message: { redirect_to: 'http://bank.example/3ds' } },
    });
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('falls back to the hosted checkout page when no session can be made', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'not_configured' }, { status: 503 })),
    );
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, assign });
    expect(await startCheckout('web', { onOutcome: vi.fn() })).toBe('left');
    expect(sdk.DodoPayments.Checkout.open).not.toHaveBeenCalled();
    const url = new URL(String(assign.mock.calls[0]?.[0]));
    expect(url.pathname).toMatch(/^\/buy\/pdt_/);
    expect(url.searchParams.has('discountCode')).toBe(false);
  });
});
