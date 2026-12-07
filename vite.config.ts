import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const root = resolve(__dirname);

/**
 * Local/dev builds use `/`.
 * Pages builds use OPENEDIT_BASE when set, otherwise `/OpenEdit/` for
 * https://expertsols.github.io/OpenEdit/. For a custom domain root, set:
 *   OPENEDIT_BASE=/ npm run build:pages
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const pagesBase = env.OPENEDIT_BASE || '/OpenEdit/';

  return {
    base: mode === 'pages' ? pagesBase : '/',
    plugins: [react()],
    resolve: {
      alias: [
        {
          find: '@openedit/core/styles',
          replacement: resolve(root, 'packages/core/src/styles'),
        },
        {
          find: '@openedit/core',
          replacement: resolve(root, 'packages/core/src/index.ts'),
        },
        {
          find: '@openedit/html',
          replacement: resolve(root, 'packages/html/src/index.ts'),
        },
        {
          find: '@openedit/react',
          replacement: resolve(root, 'packages/react/src/index.ts'),
        },
      ],
    },
    test: {
      environment: 'jsdom',
      setupFiles: './tests/setup.ts',
      css: true,
    },
  };
});
