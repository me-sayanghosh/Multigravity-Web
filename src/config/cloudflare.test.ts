import { describe, expect, it } from 'vitest';
import headers from '../../public/_headers?raw';
import redirects from '../../public/_redirects?raw';
import { securityHeaders } from './securityHeaders';
import { site } from './site';

describe('Cloudflare Pages files', () => {
  it('sends the same security headers as the preview server', () => {
    for (const [key, value] of Object.entries(securityHeaders)) {
      expect(headers).toContain(`  ${key}: ${value}\n`);
    }
  });

  it('sends the install addresses to the newest release', () => {
    for (const file of ['install.sh', 'install.ps1']) {
      expect(redirects).toContain(
        `/${file} ${site.repo.url}/releases/latest/download/${file} 302\n`,
      );
    }
  });
});
