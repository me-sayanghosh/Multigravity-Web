// Captures the site's screenshots from the desktop app, with the same patched
// build, sample accounts and projects as the film (see README.md here).
//
//   npm run screenshots:capture              then: npm run screenshots:optimize
//
// Expects the desktop repository at ../Multigravity (override with
// MG_DESKTOP_REPO). Builds in a temporary folder; set MG_FILM_WORK to keep and
// reuse one, which makes the next run much faster. Writes 2560x1600 PNGs to
// assets-src/screenshots. macOS only, with Rust and ffmpeg.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '../..');
const repo = path.resolve(root, process.env.MG_DESKTOP_REPO ?? '../Multigravity');
const out = path.join(root, 'assets-src/screenshots');
const keep = process.env.MG_FILM_WORK;
const work = keep ? path.resolve(keep) : await fs.mkdtemp(path.join(os.tmpdir(), 'mg-stills-'));

// The window's own buttons are drawn by macOS, so the app's capture leaves them out.
const lights = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="2560" height="1600">${[
    ['#ff5f57', 20],
    ['#febc2e', 40],
    ['#28c840', 60],
  ]
    .map(([color, x]) => `<circle cx="${x}" cy="16" r="6" fill="${color}"/>`)
    .join('')}</svg>`,
);

try {
  execFileSync(
    'bash',
    [path.join(import.meta.dirname, 'capture/record.sh'), repo, work, 'stills'],
    { stdio: 'inherit' },
  );
  const take = path.join(work, 'take');
  for (const file of (await fs.readdir(take)).filter((name) => name.endsWith('.png'))) {
    await sharp(path.join(take, file))
      .composite([{ input: lights }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(out, file));
    console.log('saved', file);
  }
} finally {
  if (!keep) await fs.rm(work, { recursive: true, force: true });
}
