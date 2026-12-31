import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkout } from '../config/pricing';
import { DODO_API } from './checkoutSession';
import { BUSINESS_ID, handleLicense, PRODUCTS, type Claims } from './license';

const DAY = 24 * 3_600_000;
const KEY = 'MG-TEST-ABCD-1234';
const DEVICE = 'a'.repeat(64);
const NONCE = '1'.repeat(32);
const LIFETIME = 'pdt_0Nv2GiPDUwot9TDrBPewa';
const MONTHLY = 'pdt_0NvFoQ41iJHXnpQPXvvkG';

const bytes = (text: string) =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

/** A key pair, its private half as `openssl genpkey` writes it. */
async function keyPair() {
  const pair = (await crypto.subtle.generateKey('Ed25519', true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair;
  const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const oneLine = btoa(String.fromCharCode(...der));
  return {
    oneLine,
    secret: `-----BEGIN PRIVATE KEY-----\n${oneLine}\n-----END PRIVATE KEY-----\n`,
    pub: pair.publicKey,
  };
}
const ours = await keyPair();
const env = { LICENSE_SIGNING_KEY: ours.secret };

/** Dodo's license calls, for one key with three places. */
function fakeDodo(product = LIFETIME, business = BUSINESS_ID) {
  const state = { active: true, instances: [] as string[], made: 0, calls: [] as string[] };
  const refuse = (status: number) => Response.json({ code: 'NO', message: 'no' }, { status });
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const call = String(url).replace(`${DODO_API}/licenses/`, '');
    const body = JSON.parse(String(init?.body)) as Record<string, string>;
    state.calls.push(call);
    const instance = body.license_key_instance_id ?? '';
    if (call === 'validate') {
      return Response.json({ valid: state.active && state.instances.includes(instance) });
    }
    if (body.license_key !== KEY) return refuse(404);
    if (call === 'deactivate') {
      if (!state.instances.includes(instance)) return refuse(403);
      state.instances = state.instances.filter((i) => i !== instance);
      return new Response(null, { status: 200 });
    }
    if (!state.active) return refuse(403);
    if (state.instances.length >= 3) return refuse(422);
    const id = `lki_${++state.made}`;
    state.instances.push(id);
    return Response.json(
      { id, business_id: business, product: { product_id: product, name: 'x' } },
      { status: 201 },
    );
  });
  return Object.assign(state, { fetchImpl: fetchImpl as unknown as typeof fetch });
}

type Dodo = ReturnType<typeof fakeDodo>;

async function ask(dodo: Dodo, fields: Record<string, unknown> = {}, withEnv = env) {
  const request = new Request('https://multigravity.space/api/license', {
    method: 'POST',
    body: JSON.stringify({ key: KEY, device: DEVICE, nonce: NONCE, ...fields }),
  });
  const res = await handleLicense(request, withEnv, dodo.fetchImpl);
  return { status: res.status, ...((await res.json()) as { token?: string; error?: string }) };
}

const activate = (dodo: Dodo, fields = {}) =>
  ask(dodo, { name: 'MultiGravity · macOS', ...fields });

/** What a token says, after checking the signature the way the app does. */
async function read(token = ''): Promise<Claims> {
  const [body = '', signature = ''] = token.split('.');
  const signed = new TextEncoder().encode(body);
  expect(await crypto.subtle.verify('Ed25519', ours.pub, bytes(signature), signed)).toBe(true);
  return JSON.parse(atob(body.replaceAll('-', '+').replaceAll('_', '/'))) as Claims;
}

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => void vi.restoreAllMocks());

describe('POST /api/license', () => {
  it('activates a key and signs who, what and until when', async () => {
    for (const [product, plan, days] of [
      [LIFETIME, 'lifetime', 14],
      [MONTHLY, 'monthly', 7],
    ] as const) {
      const before = Date.now();
      const { status, token } = await activate(fakeDodo(product));
      expect(status).toBe(200);
      const claims = await read(token);
      expect(claims).toMatchObject({ v: 1, nonce: NONCE, device: DEVICE, instance: 'lki_1' });
      expect(claims).toMatchObject({ product, plan });
      expect(claims.issued).toBeGreaterThanOrEqual(before);
      expect(claims.expires - claims.issued).toBe(days * DAY);
      expect(JSON.stringify(claims)).not.toContain(KEY);
    }
  });

  it('knows every product the site sells', () => {
    expect(PRODUCTS[checkout.productId]).toBe('lifetime');
    if (checkout.monthlyProductId) expect(PRODUCTS[checkout.monthlyProductId]).toBe('monthly');
  });

  it('gives back the activation of a key for something else', async () => {
    for (const dodo of [
      fakeDodo('pdt_snow'),
      fakeDodo('toString'),
      fakeDodo(LIFETIME, 'bus_other'),
    ]) {
      expect(await activate(dodo)).toEqual({ status: 409, error: 'other_product' });
      expect(dodo.instances).toEqual([]);
    }
  });

  it('renews with the last token, even an expired one, on the same activation', async () => {
    const dodo = fakeDodo(MONTHLY);
    const first = await activate(dodo);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 30 * DAY);
    const nonce = '2'.repeat(32);
    const again = await read((await ask(dodo, { token: first.token, nonce })).token);
    expect(again).toMatchObject({ nonce, instance: 'lki_1', plan: 'monthly' });
    expect(again.issued).toBeGreaterThan((await read(first.token)).expires);
    expect(dodo.calls).toEqual(['activate', 'validate']);
  });

  it('locks a paused key and unlocks it again', async () => {
    const dodo = fakeDodo(MONTHLY);
    const { token } = await activate(dodo);
    dodo.active = false;
    expect(await ask(dodo, { token })).toEqual({ status: 403, error: 'inactive' });
    expect(await activate(dodo)).toEqual({ status: 403, error: 'inactive' });
    dodo.active = true;
    expect((await ask(dodo, { token })).status).toBe(200);
  });

  it('takes no token but its own, for the same key and computer', async () => {
    const dodo = fakeDodo();
    const { token = '' } = await activate(dodo);
    const [body = '', signature] = token.split('.');
    const claims = { ...(await read(token)), device: 'b'.repeat(64) };
    const edited = btoa(JSON.stringify(claims)).replaceAll('=', '');
    const theirs = { LICENSE_SIGNING_KEY: (await keyPair()).secret };
    const { token: foreign } = await ask(fakeDodo(), { name: 'x' }, theirs);
    expect(foreign).toBeTruthy();
    dodo.calls.length = 0;
    for (const fields of [
      { token, device: 'b'.repeat(64) },
      { token, key: 'ANOTHER-SELLERS-KEY' },
      { token: `${edited}.${signature}`, device: 'b'.repeat(64) },
      { token: foreign },
      { token: `${body}.` },
      { token: body },
    ]) {
      expect(await ask(dodo, fields)).toEqual({ status: 400, error: 'bad_token' });
    }
    expect(dodo.calls).toEqual([]);
  });

  it('swaps an activation from before there were tokens, even with every place taken', async () => {
    const dodo = fakeDodo();
    dodo.instances = ['lki_old'];
    const swapped = await read((await activate(dodo, { replaces: 'lki_old' })).token);
    expect(swapped.instance).toBe('lki_1');
    expect(dodo.instances).toEqual(['lki_1']);

    dodo.instances = ['lki_old', 'lki_b', 'lki_c'];
    expect((await activate(dodo, { replaces: 'lki_old' })).status).toBe(200);
    expect(dodo.instances).toEqual(['lki_b', 'lki_c', 'lki_2']);

    // One that isn't this key's frees nothing.
    const full = { status: 422, error: 'limit_reached' };
    expect(await activate(dodo, { replaces: 'lki_stranger' })).toEqual(full);
    expect(await activate(dodo)).toEqual(full);
    expect(dodo.instances).toHaveLength(3);
  });

  it('never calls a key dead because Dodo could not be asked', async () => {
    const good = await activate(fakeDodo());
    const down = { status: 502, error: 'unreachable' };
    for (const answer of [
      async () => new Response('<h1>Blocked</h1>', { status: 403 }),
      async () => new Response('Not here', { status: 404 }),
      async () => Response.json({ code: 'INTERNAL' }, { status: 500 }),
      async () => Response.json({}),
      async () => {
        throw new Error('offline');
      },
    ]) {
      const dodo = { ...fakeDodo(), fetchImpl: answer as unknown as typeof fetch };
      expect(await ask(dodo, { token: good.token })).toEqual(down);
      expect(await activate(dodo)).toEqual(down);
    }
    expect(await activate(fakeDodo(), { key: 'NOPE' })).toEqual({
      status: 404,
      error: 'not_found',
    });
  });

  it('asks Dodo nothing without a signing key or a proper request', async () => {
    const dodo = fakeDodo();
    for (const secret of ['', 'not a key', 'bm90IGEga2V5']) {
      const res = await ask(dodo, { name: 'x' }, { LICENSE_SIGNING_KEY: secret });
      expect(res).toEqual({ status: 503, error: 'not_configured' });
    }
    for (const fields of [
      { name: undefined },
      { name: 'x', key: 'has spaces' },
      { name: 'x', device: 'short' },
      { name: 'x', nonce: 7 },
      { name: 'x', replaces: '../x' },
      { token: '' },
    ]) {
      expect(await ask(dodo, fields)).toEqual({ status: 400, error: 'bad_request' });
    }
    const get = new Request('https://multigravity.space/api/license');
    expect((await handleLicense(get, env, dodo.fetchImpl)).status).toBe(405);
    expect(dodo.calls).toEqual([]);
  });

  it('accepts the key as a file or as one line of base64', async () => {
    expect(
      (await ask(fakeDodo(), { name: 'x' }, { LICENSE_SIGNING_KEY: ours.oneLine })).status,
    ).toBe(200);
  });
});
