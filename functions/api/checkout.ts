// Cloudflare Pages Function: POST /api/checkout. The logic, and its tests, are
// in src/server/checkoutSession.ts.
import { handleCheckout, type CheckoutEnv } from '../../src/server/checkoutSession';

export const onRequest = (context: { request: Request; env: CheckoutEnv }) =>
  handleCheckout(context.request, context.env);
