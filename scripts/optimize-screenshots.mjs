// Converts the PNG screenshots in assets-src/screenshots into the AVIF and
// WebP files the site serves, at three widths each (640, 960, 1440).
//   npm run screenshots:optimize
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const sourceDir = path.join(root, 'assets-src/screenshots');
const outDir = path.join(root, 'src/assets/screenshots');
const widths = [640, 960, 1440];

await fs.mkdir(outDir, { recursive: true });
const files = (await fs.readdir(sourceDir)).filter((file) => file.endsWith('.png'));

for (const file of files) {
  const name = path.basename(file, '.png');
  for (const width of widths) {
    const image = sharp(path.join(sourceDir, file)).resize({ width, withoutEnlargement: true });
    const avif = path.join(outDir, `${name}-${width}.avif`);
    const webp = path.join(outDir, `${name}-${width}.webp`);
    await image.clone().avif({ quality: 55, effort: 6 }).toFile(avif);
    await image.clone().webp({ quality: 80, effort: 6 }).toFile(webp);
  }
  console.log(`optimized ${name}`);
}
