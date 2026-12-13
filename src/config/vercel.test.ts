import { describe, expect, it } from 'vitest';
import vercelRaw from '../../vercel.json?raw';

type Rule = { source: string; headers: { key: string; value: string }[] };
const vercel = JSON.parse(vercelRaw) as {
  rewrites: { source: string; destination: string }[];
  headers: Rule[];
  outputDirectory: string;
};

const headerFor = (source: string, key: string) =>
  vercel.headers.find((rule) => rule.source === source)?.headers.find((h) => h.key === key)?.value;

describe('vercel.json', () => {
  it('serves the built folder', () => {
    expect(vercel.outputDirectory).toBe('dist');
  });

  it('sends unknown paths to the SPA, which draws the 404 itself', () => {
    expect(vercel.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' });
  });

  it('caches hashed assets for a year and never caches index.html', () => {
    expect(headerFor('/assets/(.*)', 'Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(headerFor('/index.html', 'Cache-Control')).toContain('must-revalidate');
  });

  it('gives un-hashed images and icons a short cache', () => {
    const value = headerFor('/(.*)\\.(png|ico|svg|webmanifest)', 'Cache-Control');
    expect(value).toBe('public, max-age=86400');
  });
});
