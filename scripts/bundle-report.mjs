// Builds with source maps into a temp folder and prints how many bytes of the
// main bundle each package (or src folder) contributes.
//   npm run bundle:report
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SourceMapConsumer } from 'source-map-js';

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-bundle-'));
execFileSync('npx', ['vite', 'build', '--sourcemap', '--outDir', outDir], { stdio: 'ignore' });

const assets = path.join(outDir, 'assets');
const main = fs.readdirSync(assets).find((file) => /^index-.*\.js$/.test(file));
const code = fs.readFileSync(path.join(assets, main), 'utf8');
const map = new SourceMapConsumer(
  JSON.parse(fs.readFileSync(path.join(assets, `${main}.map`), 'utf8')),
);
const lines = code.split('\n');

// Attribute each mapped run of generated code to its source file.
const bySource = new Map();
let previous = null;
map.eachMapping((mapping) => {
  if (previous) {
    const end =
      previous.line === mapping.generatedLine
        ? mapping.generatedColumn
        : lines[previous.line - 1].length;
    const key = previous.source ?? '(generated)';
    bySource.set(key, (bySource.get(key) ?? 0) + Math.max(0, end - previous.column));
  }
  previous = {
    line: mapping.generatedLine,
    column: mapping.generatedColumn,
    source: mapping.source,
  };
});

const groupOf = (source) => {
  const pkg = source.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
  if (pkg) return pkg[1];
  const local = source.split('/src/')[1];
  return local ? `src/${local.split('/').slice(0, 2).join('/')}` : source;
};
const groups = new Map();
for (const [source, bytes] of bySource)
  groups.set(groupOf(source), (groups.get(groupOf(source)) ?? 0) + bytes);

console.log(`${main}: ${(code.length / 1024).toFixed(0)} kB (minified, before gzip)\n`);
for (const [name, bytes] of [...groups].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
  console.log(`${(bytes / 1024).toFixed(1).padStart(7)} kB  ${name}`);
}
fs.rmSync(outDir, { recursive: true, force: true });
