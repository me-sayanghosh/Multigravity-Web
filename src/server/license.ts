/**
 * POST /api/license: asks Dodo Payments about a license key for the desktop app
 * and answers with a short-lived token signed with Ed25519.
 *
 * Dodo does not sign its answers, so an app that asked Dodo itself could be
 * answered by anyone who controls the computer. The app has the public half of
 * our key built in and unlocks only with a token signed here.
 *
 * Runs as a Cloudflare Pages Function (see functions/api/license.ts). The
 * private key is the Pages secret LICENSE_SIGNING_KEY. Nothing is stored, and
 * keys are never logged.
 */
import type { Plan } from '../config/pricing';
import { DODO_API } from './checkoutSession';

export interface LicenseEnv {
  /** Ed25519 private key, PKCS #8: a PEM file or just its base64. */
  LICENSE_SIGNING_KEY?: string;
}

/** Our business at Dodo: its license calls answer for every seller's keys. */
export const BUSINESS_ID = 'bus_0Nu3YCQOB85693hFl3NQD';

/**
 * Every Dodo product whose keys unlock MultiGravity. Add new ones; never remove
 * one that was sold, or its keys can't be activated on another computer.
 */
export const PRODUCTS: Readonly<Record<string, Plan>> = {
  pdt_0Nv2GiPDUwot9TDrBPewa: 'lifetime',
  pdt_0NvFoQ41iJHXnpQPXvvkG: 'monthly',
};

const DAY_MS = 24 * 3_600_000;

/** How long a token is good for, which is how long the app runs offline. */
const TOKEN_DAYS: Readonly<Record<Plan, number>> = { lifetime: 14, monthly: 7 };

/** What a token says. Times are UTC milliseconds. */
export interface Claims {
  v: 1;
  /** The random value the app sent, so an old answer can't be played back. */
  nonce: string;
  /** Salted hash of the computer's ID. */
  device: string;
  /** SHA-256 of the license key, in hex. */
  key: string;
  /** Dodo's ID of this computer's activation. */
  instance: string;
  product: string;
  plan: Plan;
  issued: number;
  expires: number;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** An answer other than a token. The app goes by `error`, not by the status. */
class Refusal extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, status: number) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
    c.charCodeAt(0),
  );
}

async function sha256Hex(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
}

interface SigningKeys {
  sign: CryptoKey;
  verify: CryptoKey;
}

/** The secret, and the public half worked out from it. */
async function importKeys(secret: string): Promise<SigningKeys> {
  const der = fromBase64(secret.replace(/-----[^-]+-----|\s/g, ''));
  const sign = await crypto.subtle.importKey('pkcs8', der, 'Ed25519', true, ['sign']);
  const { kty, crv, x } = await crypto.subtle.exportKey('jwk', sign);
  const verify = await crypto.subtle.importKey('jwk', { kty, crv, x }, 'Ed25519', false, [
    'verify',
  ]);
  return { sign, verify };
}

/** `base64url(claims as JSON).base64url(signature over the first part)`. */
async function seal(keys: SigningKeys, claims: Claims): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(claims)));
  const signature = await crypto.subtle.sign('Ed25519', keys.sign, encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

/** The claims of a token signed here, expired or not; null for anything else. */
async function open(keys: SigningKeys, token: string): Promise<Claims | null> {
  const [body = '', signature = ''] = token.split('.');
  try {
    const ours = await crypto.subtle.verify(
      'Ed25519',
      keys.verify,
      fromBase64(signature),
      encoder.encode(body),
    );
    return ours ? (JSON.parse(new TextDecoder().decode(fromBase64(body))) as Claims) : null;
  } catch {
    return null;
  }
}

/** One of Dodo's public license calls. Throws a Refusal for anything but a yes. */
async function askDodo(
  fetchImpl: typeof fetch,
  call: 'activate' | 'validate' | 'deactivate',
  body: Record<string, string>,
): Promise<Record<string, unknown>> {
  let answer: Response;
  try {
    answer = await fetchImpl(`${DODO_API}/licenses/${call}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Refusal('unreachable', 502);
  }
  const data = (await answer.json().catch(() => null)) as Record<string, unknown> | null;
  if (answer.ok) return data ?? {};
  // Dodo refuses in JSON. A block page in front of it must not look like a dead key.
  if (typeof data?.code === 'string') {
    if (answer.status === 403) throw new Refusal('inactive', 403);
    if (answer.status === 404) throw new Refusal('not_found', 404);
    if (answer.status === 422) throw new Refusal('limit_reached', 422);
  }
  console.error(`Dodo refused to ${call} a license: HTTP ${answer.status}`);
  throw new Refusal('unreachable', 502);
}

interface Asked {
  key: string;
  device: string;
  nonce: string;
  /** What to call this computer at Dodo, when activating. */
  name?: string;
  /** An activation of this computer to give up for the new one. */
  replaces?: string;
  /** The last token, which makes this a check instead of an activation. */
  token?: string;
}

function parseRequest(body: unknown): Asked | null {
  if (typeof body !== 'object' || body === null) return null;
  const { key, device, nonce, name, replaces, token } = body as Record<string, unknown>;
  const fits = (value: unknown, pattern: RegExp) =>
    typeof value === 'string' && pattern.test(value);
  const ok =
    fits(key, /^[A-Za-z0-9_-]{1,200}$/) &&
    fits(device, /^[0-9a-f]{64}$/) &&
    fits(nonce, /^[0-9a-f]{32}$/) &&
    (token === undefined ? fits(name, /^.{1,100}$/) : fits(token, /^[A-Za-z0-9_.-]{1,2000}$/)) &&
    (replaces === undefined || fits(replaces, /^[A-Za-z0-9_]{1,100}$/));
  return ok ? (body as Asked) : null;
}

type Activation = Pick<Claims, 'instance' | 'product' | 'plan'>;

/** Uses one of the key's computers, and checks what the key was sold for. */
async function activate(fetchImpl: typeof fetch, asked: Asked): Promise<Activation> {
  const { key, name = '', replaces } = asked;
  const giveUp = (instance: string) =>
    askDodo(fetchImpl, 'deactivate', { license_key: key, license_key_instance_id: instance });
  const take = () => askDodo(fetchImpl, 'activate', { license_key: key, name });

  let made: Record<string, unknown>;
  let toGiveUp = replaces;
  try {
    made = await take();
  } catch (e) {
    if (!(e instanceof Refusal && e.code === 'limit_reached' && replaces)) throw e;
    // All places are taken, one of them by this computer: free that one first.
    await giveUp(replaces).catch(() => {
      throw e;
    });
    toGiveUp = undefined;
    made = await take();
  }

  const instance = made.id;
  if (typeof instance !== 'string') throw new Refusal('unreachable', 502);
  const product = (made.product as { product_id?: unknown } | undefined)?.product_id;
  const plan =
    typeof product === 'string' && Object.hasOwn(PRODUCTS, product) ? PRODUCTS[product] : undefined;
  if (made.business_id !== BUSINESS_ID || typeof product !== 'string' || !plan) {
    // Someone else's customer: give the activation back.
    await giveUp(instance).catch(() => {});
    throw new Refusal('other_product', 409);
  }
  if (toGiveUp) await giveUp(toGiveUp).catch(() => {});
  return { instance, product, plan };
}

/**
 * Whether an activation still stands. Dodo's check does not say what the key is
 * for, so another seller's key would pass: the last token shows that it was
 * looked at when it was activated.
 */
async function check(
  fetchImpl: typeof fetch,
  keys: SigningKeys,
  asked: Asked,
  keyHash: string,
): Promise<Activation> {
  const last = await open(keys, asked.token ?? '');
  if (!last || last.key !== keyHash || last.device !== asked.device) {
    throw new Refusal('bad_token', 400);
  }
  const { valid } = await askDodo(fetchImpl, 'validate', {
    license_key: asked.key,
    license_key_instance_id: last.instance,
  });
  if (valid === false) throw new Refusal('inactive', 403);
  if (valid !== true) throw new Refusal('unreachable', 502);
  return { instance: last.instance, product: last.product, plan: last.plan };
}

export async function handleLicense(
  request: Request,
  env: LicenseEnv,
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  const asked = parseRequest(await request.json().catch(() => null));
  if (!asked) return json({ error: 'bad_request' }, 400);

  // Before Dodo is asked: an activation that can't be signed for would be lost.
  let keys: SigningKeys;
  try {
    keys = await importKeys(env.LICENSE_SIGNING_KEY ?? '');
  } catch {
    console.error('LICENSE_SIGNING_KEY is missing or is not an Ed25519 key');
    return json({ error: 'not_configured' }, 503);
  }

  try {
    const key = await sha256Hex(asked.key);
    const activation = asked.token
      ? await check(fetchImpl, keys, asked, key)
      : await activate(fetchImpl, asked);
    const issued = Date.now();
    const token = await seal(keys, {
      v: 1,
      nonce: asked.nonce,
      device: asked.device,
      key,
      ...activation,
      issued,
      expires: issued + TOKEN_DAYS[activation.plan] * DAY_MS,
    });
    return json({ token });
  } catch (e) {
    if (e instanceof Refusal) return json({ error: e.code }, e.status);
    throw e;
  }
}
