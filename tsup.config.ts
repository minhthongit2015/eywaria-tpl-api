import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // `@eywaria-tpl-api/*` and `@eywaria/*` are workspace packages whose `main`/`types` point at raw
  // .ts source with no build step of their own — Node's runtime ESM loader cannot execute those.
  // Bundling them here resolves everything at build time; real npm dependencies (fastify, prisma,
  // …) stay external and load normally at runtime.
  noExternal: [/^@eywaria-tpl-api\//, /^@eywaria\//],
  // `@eywaria-libs/eywarian-vite/dev-mode` is development tooling the entry imports dynamically on a
  // source run only. tsup bundles devDependencies unless told otherwise, so without this the
  // production bundle would carry it as an unreachable chunk.
  external: [/^@eywaria-libs\/eywarian-vite(?:\/|$)/],
  // Bundled CommonJS (`ws`, under the `@eywaria/*` sources) calls `require` for Node's own modules,
  // which an ES module lacks: without this the build exits at start (`Dynamic require of "events"`).
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
});
