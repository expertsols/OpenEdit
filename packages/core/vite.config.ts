import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import dts from 'vite-plugin-dts';

/** Fully standalone ESM: TipTap/ProseMirror are bundled. No runtime deps. */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OpenEditCore',
      formats: ['es'],
      fileName: () => 'openedit-core.js',
    },
    rollupOptions: {
      // Bundle everything — consumers install @openedit/core alone.
      external: [],
      output: {
        assetFileNames: 'openedit-core.[ext]',
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
  plugins: [
    dts({
      include: ['src'],
      exclude: ['src/**/*.css'],
      rollupTypes: true,
      tsconfigPath: './tsconfig.build.json',
      skipDiagnostics: true,
    }),
  ],
});
