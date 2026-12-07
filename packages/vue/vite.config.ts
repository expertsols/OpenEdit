import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';

const coreSrc = resolve(__dirname, '../core/src');
const htmlSrc = resolve(__dirname, '../html/src');

/**
 * Standalone Vue package: html shell + core + TipTap bundled.
 * Only Vue stays external (peerDependency).
 */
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
    vue(),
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
      name: 'OpenEditVue',
      formats: ['es'],
      fileName: () => 'openedit-vue.js',
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
});
