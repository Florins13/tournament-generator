import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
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
      // React Compiler checks: flag code the compiler can't optimise (mutating props, reading
      // refs or calling Math.random during render…). Same rules as eslint-plugin-react-hooks,
      // but Oxlint runs them natively in Rust.
      'react/static-components': 'error',
      'react/use-memo': 'error',
      'react/void-use-memo': 'error',
      'react/preserve-manual-memoization': 'error',
      'react/immutability': 'error',
      'react/globals': 'error',
      'react/refs': 'error',
      'react/set-state-in-effect': 'error',
      'react/set-state-in-render': 'error',
      'react/error-boundaries': 'error',
      'react/purity': 'error',
      'react/unsupported-syntax': 'error',
      'react/incompatible-library': 'error',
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
  // React Compiler: a Babel pass that auto-memoises components and hooks at build time.
  // `react()` still handles JSX + Fast Refresh (with Oxc); Babel only runs the compiler.
  plugins: lazyPlugins(() => [react(), babel({ presets: [reactCompilerPreset()] })]),
});
