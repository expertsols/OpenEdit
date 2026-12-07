/**
 * Publish @openedit packages to npm so jsDelivr / unpkg can serve openedit.js.
 *
 * Requires NPM_TOKEN (or an already logged-in npm).
 * Usage: node scripts/publish-cdn.mjs [--dry-run]
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dryRun = process.argv.includes('--dry-run');
const packages = ['core', 'html', 'react', 'vue', 'angular'];

function run(cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
    ...opts,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log(dryRun ? 'CDN publish (dry-run)…' : 'CDN publish…');

run('npm', ['run', 'build:packages']);

const htmlDist = resolve(root, 'packages/html/dist/openedit.js');
if (!existsSync(htmlDist)) {
  console.error('Browser bundle missing after build.');
  process.exit(1);
}

run('node', ['scripts/sync-browser-bundle.mjs']);

const htmlPkg = JSON.parse(readFileSync(resolve(root, 'packages/html/package.json'), 'utf8'));
const metaPath = resolve(root, 'dist-browser/openedit.meta.json');
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));

for (const name of packages) {
  const args = ['publish', '-w', `@openedit/${name}`, '--access', 'public'];
  if (dryRun) args.push('--dry-run');
  console.log(`\n→ npm ${args.join(' ')}`);
  run('npm', args);
}

console.log('\nPublished CDN endpoints:');
console.log(`  jsDelivr  ${meta.cdn.jsdelivr}`);
console.log(`  unpkg     ${meta.cdn.unpkg}`);
console.log(`  version   ${htmlPkg.version}`);
console.log('\nPortal: set Settings → CDN browser bundle URL to the jsDelivr URL above,');
console.log('or run: php artisan openedit:refresh-cdn');
