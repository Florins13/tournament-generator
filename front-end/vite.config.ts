import react from '@vitejs/plugin-react';
import { defineConfig, lazyPlugins } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

// https://viteplus.dev/config/
export default defineConfig({
  // Same port as `ng serve`, so the backend CORS config keeps working.
  server: {
    port: 4200,
    open: true,
  },
  // Oxfmt (Prettier-compatible formatter)
  fmt: {
    singleQuote: true,
    printWidth: 100,
  },
  // Oxlint
  lint: {
    plugins: ['react', 'typescript', 'oxc'],
    rules: {
      'react/rules-of-hooks': 'error',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
  },
  // Vitest: two projects, picked by file extension
  test: {
    projects: [
      {
        // Pure logic (no DOM) → fast, runs in Node
        extends: true,
        test: { name: 'unit', include: ['src/**/*.test.ts'], environment: 'node' },
      },
      {
        // Components → real Chromium via Playwright (Browser Mode)
        extends: true,
        test: {
          name: 'browser',
          include: ['src/**/*.test.tsx'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
  plugins: lazyPlugins(() => [react()]),
});
