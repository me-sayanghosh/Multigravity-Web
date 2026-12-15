/**
 * Security headers sent with every response. Single source of truth: Vite's
 * preview server serves these (so the E2E suite runs under the real policy)
 * and vercel.json must carry the same values (securityHeaders.test.ts checks).
 *
 * The CSP matches what the built site does today:
 *   - one same-origin module script, no inline scripts (JSON-LD is a data block)
 *   - Cloudflare Web Analytics, which Cloudflare adds to the page: no cookies
 *   - same-origin stylesheets only. React sets inline styles through the CSSOM,
 *     which CSP does not restrict, so there is no 'unsafe-inline' anywhere
 *   - self-hosted fonts and images (data: for tiny inlined icons)
 *   - no other network calls. If you switch on download analytics or the newsletter form,
 *     add that endpoint's origin to connect-src.
 */
// upgrade-insecure-requests is left out on purpose: Safari then upgrades http://localhost
// to https and the local preview breaks. Vercel redirects http to https and HSTS covers
// return visits.
const csp = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const securityHeaders: Record<string, string> = {
  'Content-Security-Policy': csp,
  // Browsers ignore this over plain http, so it is harmless on localhost.
  // No includeSubDomains/preload: those commit every subdomain; add them deliberately.
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
};
