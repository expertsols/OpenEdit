import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import dts from 'vite-plugin-dts';

const coreSrc = resolve(__dirname, '../core/src');
const htmlSrc = resolve(__dirname, '../html/src');

export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '@openedit/html': resolve(htmlSrc, 'index.ts'),
      '@openedit/core': resolve(coreSrc, 'index.ts'),
      '@openedit/core/styles': resolve(coreSrc, 'styles'),
    },
  },
  plugins: [
    dts({
      include: ['src'],
      rollupTypes: true,
      tsconfigPath: './tsconfig.json',
      skipDiagnostics: true,
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OpenEditElement',
      formats: ['es'],
      fileName: () => 'openedit-element.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
});
