import { describe, expect, it } from 'vitest';
import vercelRaw from '../../vercel.json?raw';
import { securityHeaders } from './securityHeaders';

type Rule = { source: string; headers: { key: string; value: string }[] };
const vercel = JSON.parse(vercelRaw) as { headers: Rule[] };

describe('security headers', () => {
  it('vercel.json sends exactly the headers in securityHeaders.ts', () => {
    const rule = vercel.headers.find((r) => r.source === '/(.*)');
    expect(rule, 'a catch-all header rule').toBeDefined();
    const sent = Object.fromEntries(rule!.headers.map((h) => [h.key, h.value]));
    expect(sent).toEqual(securityHeaders);
  });

  it('has the headers a static site should', () => {
    expect(Object.keys(securityHeaders)).toEqual(
      expect.arrayContaining([
        'Content-Security-Policy',
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'Referrer-Policy',
        'Permissions-Policy',
      ]),
    );
  });

  describe('Content-Security-Policy', () => {
    const csp = securityHeaders['Content-Security-Policy']!;
    const directive = (name: string) =>
      csp
        .split(';')
        .map((d) => d.trim())
        .find((d) => d === name || d.startsWith(`${name} `));

    it('allows no inline or eval script, and no remote code but Cloudflare Web Analytics', () => {
      expect(directive('script-src')).toBe(
        "script-src 'self' https://static.cloudflareinsights.com",
      );
      expect(csp).not.toContain('unsafe-eval');
    });

    it('allows no inline styles at all', () => {
      expect(directive('style-src')).toBe("style-src 'self'");
      expect(csp).not.toContain('unsafe-inline');
    });

    it('cannot be framed, embed plugins, or post forms elsewhere', () => {
      expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'");
      expect(directive('object-src')).toBe("object-src 'none'");
      expect(directive('form-action')).toBe("form-action 'self'");
      expect(directive('base-uri')).toBe("base-uri 'self'");
    });
  });
});
