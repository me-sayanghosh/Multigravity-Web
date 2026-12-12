// Lighthouse budget for every page (mobile settings). Serve the build first:
//   npm run build && npx vite preview --port 4173
//   npm run lighthouse            (or BASE=https://staging.example npm run lighthouse)
// Fails when performance < 90 or accessibility, best practices or SEO < 100.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const base = process.env.BASE ?? 'http://localhost:4173';
const pages = [
  '/',
  '/product',
  '/download',
  '/use-cases',
  '/use-cases/team-lead',
  '/releases',
  '/security',
  '/privacy',
  '/terms',
  '/no-such-page',
];
const budget = { performance: 90, accessibility: 100, 'best-practices': 100, seo: 100 };
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-lighthouse-'));
let failed = false;

for (const page of pages) {
  const output = path.join(outDir, 'report.json');
  execFileSync(
    'npx',
    [
      'lighthouse',
      `${base}${page}`,
      '--quiet',
      '--chrome-flags=--headless=new',
      '--only-categories=performance,accessibility,best-practices,seo',
      '--output=json',
      `--output-path=${output}`,
    ],
    { stdio: 'ignore' },
  );
  const report = JSON.parse(fs.readFileSync(output, 'utf8'));
  const scores = Object.fromEntries(
    Object.values(report.categories).map((c) => [c.id, Math.round(c.score * 100)]),
  );
  const misses = Object.entries(budget).filter(([id, min]) => {
    // The 404 is noindex on purpose, which Lighthouse counts against SEO.
    if (id === 'seo' && page === '/no-such-page') return false;
    return scores[id] < min;
  });
  if (misses.length) failed = true;
  console.log(
    `${misses.length ? '✗' : '✓'} ${page.padEnd(22)}`,
    Object.entries(scores)
      .map(([id, score]) => `${id} ${score}`)
      .join('  '),
  );
}

fs.rmSync(outDir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
