import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const coreSrc = resolve(__dirname, '../core/src');

/**
 * Zero-dependency CDN / file:// artifact: dist/openedit.js (IIFE).
 * TipTap, ProseMirror, core, and styles are all inlined.
 */
export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      // Avoid pulling CSS side-effects; browser.ts inlines styles itself.
      '@openedit/core': resolve(coreSrc, 'runtime.ts'),
    },
  },

  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/browser.ts'),
      name: 'OpenEdit',
      formats: ['iife'],
      fileName: () => 'openedit.js',
    },
    rollupOptions: {
      external: [],
      output: {
        inlineDynamicImports: true,
        exports: 'default',
        extend: false,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
});
