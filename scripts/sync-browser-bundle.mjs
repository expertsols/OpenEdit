import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(root, 'packages/html/dist/openedit.js');
const pkg = JSON.parse(readFileSync(resolve(root, 'packages/html/package.json'), 'utf8'));
const to = resolve(root, 'dist-browser/openedit.js');

if (!existsSync(from)) {
  console.error('Missing packages/html/dist/openedit.js — build @openedit/html first.');
  process.exit(1);
}

const source = readFileSync(from);
const gzipped = gzipSync(source, { level: 9 });

const meta = {
  package: pkg.name,
  version: pkg.version,
  file: 'openedit.js',
  bytes: source.length,
  gzipBytes: gzipped.length,
  bytesLabel: formatKb(source.length),
  gzipLabel: formatKb(gzipped.length),
  generatedAt: new Date().toISOString(),
  cdn: {
    jsdelivr: `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/dist/openedit.js`,
    jsdelivrLatest: `https://cdn.jsdelivr.net/npm/${pkg.name}/dist/openedit.js`,
    unpkg: `https://unpkg.com/${pkg.name}@${pkg.version}/dist/openedit.js`,
    unpkgLatest: `https://unpkg.com/${pkg.name}/dist/openedit.js`,
  },
};

mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
writeFileSync(to.replace(/\.js$/, '.meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
writeFileSync(`${to}.gz`, gzipped);

console.log(`Synced browser bundle → ${to}`);
console.log(
  `Bundle size ${meta.bytesLabel} raw · ${meta.gzipLabel} gzip · CDN ${meta.cdn.jsdelivr}`,
);

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}
