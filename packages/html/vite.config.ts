import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import dts from 'vite-plugin-dts';

const coreSrc = resolve(__dirname, '../core/src');

/** Fully standalone ESM: core + TipTap bundled. Zero runtime dependencies. */
export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '@openedit/core': resolve(coreSrc, 'index.ts'),
      '@openedit/core/styles': resolve(coreSrc, 'styles'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OpenEditHtml',
      formats: ['es'],
      fileName: () => 'openedit-html.js',
    },
    rollupOptions: {
      external: [],
      output: {
        assetFileNames: 'openedit-html.[ext]',
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
  plugins: [
    dts({
      include: ['src'],
      exclude: ['src/browser.ts'],
      rollupTypes: true,
      tsconfigPath: './tsconfig.build.json',
      skipDiagnostics: true,
    }),
  ],
});
