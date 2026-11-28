import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    coverage: {
      thresholds: {
        branches: 35,
        functions: 30,
        lines: 45,
        statements: 45,
      },
    },
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
  },
});
