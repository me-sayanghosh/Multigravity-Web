// Cloudflare Pages Function: POST /api/license. The logic, and its tests, are
// in src/server/license.ts.
import { handleLicense, type LicenseEnv } from '../../src/server/license';

export const onRequest = (context: { request: Request; env: LicenseEnv }) =>
  handleLicense(context.request, context.env);
