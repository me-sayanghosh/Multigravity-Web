import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { latestRelease } from '@/config/releases';
import { JsonLd } from './JsonLd';
import { softwareApplication } from './softwareApplication';

describe('JsonLd', () => {
  it('embeds the software application as parseable JSON-LD', () => {
    const { container } = render(<JsonLd data={softwareApplication()} />);
    const script = container.querySelector('script[type="application/ld+json"]')!;
    const data = JSON.parse(script.textContent!);
    expect(data['@type']).toBe('SoftwareApplication');
    expect(data.softwareVersion).toBe(latestRelease.version);
    expect(data.downloadUrl).toMatch(/\/download$/);
    expect(data).not.toHaveProperty('offers');
  });

  it('cannot be broken out of with a closing script tag', () => {
    const { container } = render(<JsonLd data={{ name: '</script><b>x</b>' }} />);
    expect(container.querySelector('b')).toBeNull();
    expect(JSON.parse(container.querySelector('script')!.textContent!).name).toBe(
      '</script><b>x</b>',
    );
  });
});
