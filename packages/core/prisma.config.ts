import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7 moved the datasource connection URL out of schema.prisma and into
// this config file (used by the Prisma CLI for `generate`/`migrate`/`db push`).
// The application itself connects via the `@prisma/adapter-pg` driver adapter
// in `src/services/item.service.ts`, using the same `DATABASE_URL` env var.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // `generate` needs a URL string but never opens a connection, so a missing
    // variable must not stop a fresh clone from producing types - it stopped
    // `pnpm typecheck` dead on the first run of every scaffolded project. A real
    // value is still required for `migrate`, `db push`, and the running app,
    // which fail loudly against this placeholder rather than silently.
    url: process.env['DATABASE_URL'] ?? 'postgresql://localhost:5432/app?schema=public',
  },
});
