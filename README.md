# Web API Template

A TypeScript REST API with Fastify, Zod validation, Prisma ORM, and auto-generated Swagger docs,
scaffolded as a five-package Eywarian workspace.

## Tech Stack

| Component  | Choice                          | Version       |
| ---------- | ------------------------------- | ------------- |
| Framework  | Fastify                         | 5.8.5         |
| Language   | TypeScript                      | 6.0.3         |
| Runtime    | Node.js                         | 22+           |
| Validation | Zod + fastify-type-provider-zod | 4.4.3 / 6.1.0 |
| ORM        | Prisma                          | 7.8.0         |
| Docs       | @fastify/swagger + swagger-ui   | 9.7.0 / 5.2.6 |
| Build      | tsup                            | 8.5.1         |
| Testing    | Vitest + fastify.inject()       | 4.1.7         |

## Package Layout

Five packages, per the Standard Eywarian contract.

| Package    | Owns                                                                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `server`   | The Fastify surface: routes, plugins, Swagger, the process entry point, the tsup bundle                                                  |
| `core`     | Zod schemas, domain errors, Prisma data access, and the single `apiCoreAPI` instance                                                     |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client`   | Eywaria transport, connection lifecycle, and definition registration                                                                     |
| `test`     | Every test in the workspace; no production package ships its own                                                                         |

```
.
├── packages/
│   ├── core/
│   │   ├── prisma/schema.prisma  # Database schema
│   │   ├── prisma.config.ts      # Prisma CLI config (datasource URL, migrations path)
│   │   └── src/
│   │       ├── index.ts          # Public barrel
│   │       ├── ApiCoreAPI.ts     # The capability contract, with an `items` sub-API
│   │       ├── ApiCoreService.ts # The concrete implementation + the exported instance
│   │       ├── errors.ts
│   │       ├── notes/            # PersonalNotesService: per-person data, owner asked on every call
│   │       ├── schemas/          # Zod schemas (validation + types)
│   │       └── services/         # Business logic + Prisma data access
│   ├── server/
│   │   ├── .env.example
│   │   └── src/{index.ts,app.ts,routes/}
│   ├── eywarian/src/{ApiEywarianAPI.ts,apiEywarian.ts,notes/}  # notes/: the caller's principal id and the store shelf
│   ├── client/src/bootstrapEywariaClient.ts
│   └── test/src/{core,server,eywarian,client}/
├── tsconfig.base.json
└── package.json
```

### One core API instance, one connection pool

`apiCoreAPI` holds the single `ItemService`, and therefore the single Prisma client. The routes go
through it rather than constructing their own: `new ItemService()` inside a route plugin opened a
new connection pool every time the app was built, and it gave the HTTP surface a different object
from the one the Eywaria server reaches through `eywarian.api.core`.

`/api/health` serves `apiCoreAPI.getStatus()` for the same reason — an HTTP health check and an
Eywaria status read must never be able to disagree.

### Registration happens after `listen`

`packages/server/src/index.ts` starts the HTTP server first, then registers the definition through
`packages/client`. The registration failure is logged, not fatal: a service that cannot reach
Eywaria must still serve HTTP.

## Getting Started

```bash
pnpm install
cp packages/server/.env.example packages/server/.env   # Configure environment
pnpm db:generate   # Generate the Prisma client
pnpm dev           # Dev server at http://localhost:4310
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm start         # Run the built server
```

In the pandora container, `dev` and `start` both bind 4310, and this app's `ports.json` entry for that port names both (`"scripts": ["dev", "start"]`): that is what lists the server in the devhub panel. An app generated from this template copies the entry into its own block with its own port.

The template ships `.env.example` and no `.env`: a scaffold that carried a real environment file
would copy one developer's secrets into every generated project.

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

| Root script                              | Delegates to                    |
| ---------------------------------------- | ------------------------------- |
| `dev` / `start`                          | `@eywaria-tpl-api/server`          |
| `test`                                   | `@eywaria-tpl-api/test`            |
| `build` / `typecheck`                    | every `@eywaria-tpl-api/*` package |
| `lint` / `lint:fix` / `format`           | the workspace root, in one pass |
| `db:generate` / `db:migrate` / `db:push` | `@eywaria-tpl-api/core`            |

## API Docs

Swagger UI available at `http://localhost:4310/docs` when the server is running.

## Who may call it, and why there is no login here

**This template keeps no table of people and no login of its own.** Person identity belongs to
Eywaria: it creates the account, signs the person in, keeps several accounts open at once and
verifies who is calling. A person reaches this service through the **Eywarian API** (the LiteRPC
surface in `packages/eywarian`), where the server attaches the verified caller to the call
(`currentCaller()`); that is where per-person data lives (`notes/`, below).

The **REST surface** (Fastify) is for what is not about a person: `GET /api/health`, and a worked
example of a resource that is not people, the public catalogue `GET /api/items` and
`GET /api/items/:id`. It takes no credential, issues no token and has no write route. Creating an
item is `core.items.create` on the Eywarian API, which you guard with an access manifest
(`defineAccessManifest`, `access:`) when the definition grows one.

Authentication of REST callers is **not part of this template**. A route that needs to know a
person is served through the Eywarian API instead of being given a token scheme of its own: a
second way to sign in is a second place for the refusals the server already makes (an unverified
address, a throttled one) to be wrong. If a REST route must exist for a machine caller, decide how
that caller proves itself where the route is added, and keep it off anything keyed by a person.

## Prisma Workflow

The Prisma schema, CLI config, and generated client all live in `@eywaria-tpl-api/core` — the only
package that talks to the database. The runtime adapter (`@eywaria-tpl-api/server`) never imports
Prisma directly; it consumes `ItemService` from `@eywaria-tpl-api/core` instead.

```bash
pnpm db:generate   # -> pnpm --filter @eywaria-tpl-api/core db:generate  (prisma generate)
pnpm db:migrate    # -> pnpm --filter @eywaria-tpl-api/core db:migrate   (prisma migrate dev)
pnpm db:push       # -> pnpm --filter @eywaria-tpl-api/core db:push      (prisma db push)
```

`packages/core/prisma.config.ts` reads `DATABASE_URL` via `dotenv/config`; the application itself
connects through the `@prisma/adapter-pg` driver adapter in `packages/core/src/services/item.service.ts`
using the same env var.

## Adding a New Route

1. Create the schema in `packages/core/src/schemas/my-resource.schema.ts` and re-export it from
   `packages/core/src/index.ts`.
2. Create the service in `packages/core/src/services/my-resource.service.ts`, expose it as a branch
   of `ApiCoreAPI`, and wire it into `ApiCoreService` so there is still exactly one instance.
3. Create the route in `packages/server/src/routes/my-resource.ts`, calling `apiCoreAPI.<branch>`
   — never `new MyResourceService()`.
4. Register the route in `packages/server/src/app.ts`.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

## Users, permissions and data from Eywaria

Once it connects, Eywaria is its user system too; it writes none of it. Declare who may do what in an
access manifest on its definition (`defineAccessManifest`, `access:`) — protected operations are
refused by the server before they reach it — read who called with `currentCaller()` and
`caller.can(...)` instead of keeping a user table, and ask its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in this eywarian's custody. Its users are managed on the Eywaria console at
`/eywarians/eywarian:<id>/users`; build an access page of its own only when that is not enough. The
guide, with worked examples: `eywaria/technical-docs/best-practices/eywarian-authoring.md` in the
Pandora container.

The worked example of that is `notes/`: `PersonalNotesService` (`@eywaria-tpl-api/core`) keeps each person's notes by the
principal id of whoever is calling, over a shelf `StoreNoteShelfImpl` supplies from this app's own store
(`@eywaria-tpl-api/eywarian`, with `callerPrincipalId` reading `currentCaller()`) - no `users` table, no email key, no
credential. Its tests write as one caller and read as another. Delete it, or grow it into what the app keeps
for people; whatever per-person data you add is keyed the same way.
