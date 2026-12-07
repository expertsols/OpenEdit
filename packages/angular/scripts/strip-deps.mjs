import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Published package.json must not list bundled @openedit/html. */
const distPkg = resolve(dirname(fileURLToPath(import.meta.url)), '../dist/package.json');
const pkg = JSON.parse(readFileSync(distPkg, 'utf8'));
pkg.dependencies = {};
delete pkg.devDependencies;
delete pkg.scripts;
writeFileSync(distPkg, `${JSON.stringify(pkg, null, 2)}\n`);
console.log('Stripped runtime dependencies from @openedit/angular dist package.json');
