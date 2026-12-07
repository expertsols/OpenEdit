import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * Collapse ng-packagr FESM + @openedit/html into one file.
 * Published package then has zero runtime dependencies (peer: @angular/core only).
 */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: resolve(__dirname, 'dist/fesm2022'),
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'dist/fesm2022/openedit-angular.mjs'),
      formats: ['es'],
      fileName: () => 'openedit-angular.mjs',
    },
    resolve: {
      // Prefer the fully bundled html build (zero deps) when collapsing into angular.
      dedupe: ['@openedit/html', '@openedit/core'],
    },
    rollupOptions: {
      external: [/^@angular\//, 'rxjs', 'rxjs/operators', 'tslib'],
      output: {
        inlineDynamicImports: true,
      },
    },

    target: 'es2022',
  },
});
