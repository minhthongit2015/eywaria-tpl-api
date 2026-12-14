import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // pnpm's symlinked node_modules structure makes cold-start module resolution
    // (the first Fastify plugin registration) slower than a flat/hoisted layout,
    // especially on Windows. The default 5000ms is too tight for that one-time cost.
    testTimeout: 30000,
  },
});
