import { describe, expect, it, vi } from 'vitest';
import { checkout } from '../config/pricing';
import { DODO_API, handleCheckout, isSessionUrl, sessionRequest } from './checkoutSession';

const SITE = 'https://multigravity.space';
const SESSION = 'https://checkout.dodopayments.com/session/cks_0Nv2KTLTlei0nN9LQpMLM';

function post(body: unknown = { source: 'web' }, origin: string | null = SITE): Request {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (origin) headers.set('Origin', origin);
  return new Request(`${SITE}/api/checkout`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
}

function dodo(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

describe('POST /api/checkout', () => {
  it('makes a session for one Pro with the code box and no code applied, and returns its URL', async () => {
    const fetchImpl = dodo(200, { session_id: 'cks_x', checkout_url: SESSION });
    const res = await handleCheckout(
      post({ source: 'app' }),
      { DODO_API_KEY: 'dodo_key' },
      fetchImpl,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(await res.json()).toEqual({ checkoutUrl: SESSION });

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${DODO_API}/checkouts`);
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer dodo_key');
    const sent = JSON.parse(String(init.body));
    expect(sent).toEqual({
      product_cart: [{ product_id: checkout.productId, quantity: 1 }],
      return_url: `${SITE}/thanks`,
      feature_flags: { allow_discount_code: true },
      metadata: { source: 'app' },
    });
  });

  it('ignores anything the page sends except where it came from', async () => {
    const fetchImpl = dodo(200, { checkout_url: SESSION });
    await handleCheckout(
      post({ source: 'evil', product_id: 'pdt_other', discount_codes: ['FREE'] }),
      { DODO_API_KEY: 'k' },
      fetchImpl,
    );
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual(sessionRequest(SITE, 'web'));
  });

  it('sells the monthly plan only once it has a product', async () => {
    const fetchImpl = dodo(200, { checkout_url: SESSION });
    const ask = () =>
      handleCheckout(post({ source: 'web', plan: 'monthly' }), { DODO_API_KEY: 'k' }, fetchImpl);
    const saved = checkout.monthlyProductId;
    checkout.monthlyProductId = '';
    expect((await ask()).status).toBe(503);
    expect(fetchImpl).not.toHaveBeenCalled();
    checkout.monthlyProductId = 'pdt_month';
    expect((await ask()).status).toBe(200);
    checkout.monthlyProductId = saved;
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).product_cart).toEqual([
      { product_id: 'pdt_month', quantity: 1 },
    ]);
  });

  it('refuses other sites, other methods, and works without a key only to say so', async () => {
    const fetchImpl = dodo(200, { checkout_url: SESSION });
    expect(
      (await handleCheckout(post({}, 'https://evil.example'), { DODO_API_KEY: 'k' }, fetchImpl))
        .status,
    ).toBe(403);
    expect((await handleCheckout(post({}, null), { DODO_API_KEY: 'k' }, fetchImpl)).status).toBe(
      403,
    );
    expect(
      (await handleCheckout(new Request(`${SITE}/api/checkout`), { DODO_API_KEY: 'k' }, fetchImpl))
        .status,
    ).toBe(405);
    const unset = await handleCheckout(post(), {}, fetchImpl);
    expect(unset.status).toBe(503);
    expect(await unset.json()).toEqual({ error: 'not_configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('keeps Dodo errors and odd answers out of the reply', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const refused = await handleCheckout(
      post(),
      { DODO_API_KEY: 'k' },
      dodo(401, { message: 'secret detail' }),
    );
    expect(refused.status).toBe(502);
    expect(await refused.text()).not.toContain('secret detail');
    quiet.mockRestore();

    const odd = await handleCheckout(
      post(),
      { DODO_API_KEY: 'k' },
      dodo(200, { checkout_url: 'https://evil.example/session/cks_0Nv2KTLTlei0nN9LQpMLM' }),
    );
    expect(odd.status).toBe(502);

    const down = await handleCheckout(
      post(),
      { DODO_API_KEY: 'k' },
      vi.fn(async () => {
        throw new Error('offline');
      }),
    );
    expect(down.status).toBe(502);
  });

  it('accepts only Dodo session URLs', () => {
    expect(isSessionUrl(SESSION)).toBe(true);
    expect(isSessionUrl('http://checkout.dodopayments.com/session/cks_0Nv2KTLTlei0nN9LQpMLM')).toBe(
      false,
    );
    expect(isSessionUrl('https://checkout.dodopayments.com/buy/pdt_x')).toBe(false);
    expect(isSessionUrl('https://checkout.dodopayments.com/session/cks_short')).toBe(false);
    expect(isSessionUrl(undefined)).toBe(false);
  });
});
