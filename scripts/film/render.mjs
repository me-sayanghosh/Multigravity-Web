// Renders the home page's product film from a take of the desktop app.
//
//   node scripts/film/render.mjs <take folder>            the whole film
//   node scripts/film/render.mjs <take folder> 3.5 12     just those seconds, as PNGs
//
// A take is what scripts/film/README.md describes: frames/0001.png and up,
// times.json and marks.json. Needs ffmpeg and Google Chrome. Writes the video
// files and the poster to src/assets/film.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const FPS = 60;
const WORKERS = 4;
const POSTER_AT = 4.2;

const root = path.resolve(import.meta.dirname, '../..');
const take = path.resolve(process.argv[2] ?? 'take');
const stills = process.argv.slice(3).map(Number);
const out = path.join(root, 'src/assets/film');

const read = (file) => fs.readFile(path.join(root, file), 'utf8');
const json = async (file) => JSON.parse(await fs.readFile(path.join(take, file), 'utf8'));
const silk = await read('src/components/IridescentSilk/IridescentSilk.tsx');
const glsl = (name) => silk.match(new RegExp(`const ${name} = \`([^\`]+)\``))[1];
const elephant = (await read('src/components/Logo/Logo.tsx')).match(/\sd="([^"]+)"/)[1];
const data = {
  marks: await json('marks.json'),
  times: await json('times.json'),
  shader: { vertex: glsl('VERTEX'), fragment: glsl('FRAGMENT') },
  logo: `<svg viewBox="0 0 364 368"><path fill="currentColor" fill-rule="evenodd" d="${elephant}"/></svg>`,
};

const html = await read('scripts/film/film.html');
const font = path.join(
  root,
  'node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2',
);
const browser = await chromium.launch({ channel: 'chrome' });

async function open() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
  page.on('pageerror', (error) => console.error(error));
  await page.route('http://film/**', (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
    if (pathname === '/font.woff2') return route.fulfill({ path: font });
    return route.fulfill({ path: path.join(take, pathname) });
  });
  await page.addInitScript((value) => {
    globalThis.DATA = value;
  }, data);
  await page.goto('http://film/');
  await page.evaluate(() => globalThis.document.fonts.load('500 20px "Inter Tight"'));
  return page;
}

const shoot = async (page, seconds, file) => {
  await page.evaluate((t) => globalThis.seek(t), seconds);
  await page.screenshot({ path: file });
};

if (stills.length) {
  const page = await open();
  for (const t of stills) await shoot(page, t, path.join(take, `still-${t}.png`));
  console.log('film is', await page.evaluate(() => globalThis.DURATION), 's');
  await browser.close();
  process.exit();
}

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'mg-film-'));
const pages = await Promise.all(Array.from({ length: WORKERS }, open));
const total = Math.floor((await pages[0].evaluate(() => globalThis.DURATION)) * FPS);
let next = 0;
await Promise.all(
  pages.map(async (page) => {
    while (next < total) {
      const i = next++;
      await shoot(page, i / FPS, path.join(tmp, `${String(i).padStart(5, '0')}.png`));
      if (i % 300 === 0) console.log(`${i} / ${total}`);
    }
  }),
);

await fs.mkdir(out, { recursive: true });
await shoot(pages[0], POSTER_AT, path.join(tmp, 'poster.png'));
await browser.close();
await sharp(path.join(tmp, 'poster.png'))
  .webp({ quality: 82, effort: 6 })
  .toFile(path.join(out, 'poster.webp'));

// AV1 is the smallest; H.264 plays everywhere. Phones get the small one.
const h264 = (crf) => ['-c:v', 'libx264', '-preset', 'slow', '-crf', `${crf}`, '-g', '240'];
const av1 = (crf) => ['-c:v', 'libsvtav1', '-preset', '5', '-crf', `${crf}`, '-g', '240'];
for (const [name, width, fps, codec] of [
  ['film-av1', 1920, 60, av1(36)],
  ['film', 1920, 60, h264(25)],
  ['film-small', 960, 30, h264(23)],
]) {
  execFileSync('ffmpeg', [
    ...['-y', '-loglevel', 'error', '-framerate', `${FPS}`, '-i', path.join(tmp, '%05d.png')],
    ...['-vf', `fps=${fps},scale=${width}:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p`],
    ...codec,
    ...['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'],
    ...['-movflags', '+faststart', path.join(out, `${name}.mp4`)],
  ]);
}
await fs.rm(tmp, { recursive: true, force: true });
for (const file of await fs.readdir(out)) {
  const { size } = await fs.stat(path.join(out, file));
  console.log(file, `${(size / 1024).toFixed(0)} KB`);
}
