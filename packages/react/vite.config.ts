import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

const coreSrc = resolve(__dirname, '../core/src');

/**
 * Standalone React package: TipTap + core bundled.
 * Only React / ReactDOM stay external (peerDependencies).
 */
export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '@openedit/core': resolve(coreSrc, 'index.ts'),
      '@openedit/core/styles': resolve(coreSrc, 'styles'),
    },
  },
  plugins: [
    react(),
    dts({
      include: ['src'],
      rollupTypes: true,
      tsconfigPath: './tsconfig.build.json',
      skipDiagnostics: true,
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OpenEditReact',
      formats: ['es'],
      fileName: () => 'openedit-react.js',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
      output: {
        assetFileNames: 'openedit-react.[ext]',
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
    target: 'es2022',
  },
});
