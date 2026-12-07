import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Phase 1 budget for dist-browser/openedit.js gzip (bytes). */
const MAX_GZIP_BYTES = 250 * 1024;

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const metaPath = resolve(root, 'dist-browser/openedit.meta.json');

if (!existsSync(metaPath)) {
  console.error('Missing dist-browser/openedit.meta.json — run build:packages or sync:browser first.');
  process.exit(1);
}

const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
const gzipBytes = Number(meta.gzipBytes);
if (!Number.isFinite(gzipBytes)) {
  console.error('openedit.meta.json is missing gzipBytes.');
  process.exit(1);
}

const label = meta.gzipLabel ?? `${(gzipBytes / 1024).toFixed(1)} KB`;
if (gzipBytes > MAX_GZIP_BYTES) {
  console.error(
    `Bundle gzip ${label} (${gzipBytes} bytes) exceeds Phase 1 budget of ${MAX_GZIP_BYTES} bytes (250 KB).`,
  );
  process.exit(1);
}

console.log(`Bundle gzip OK: ${label} ≤ 250 KB`);
