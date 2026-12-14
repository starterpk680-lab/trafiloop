# Trafiloop

A multi-tenant management platform for schools, academies, coaching and training centres. Each institute gets its own address, its own data and its own staff accounts, after a Super Admin approves its registration.

This repository is being built in stages. The plan, data model and state machine live in the build plan doc. Stage 1 is the foundation: no school features yet.

It is built to run on Hostinger's Node.js web app hosting: one Next.js app, a MySQL/MariaDB database, and scheduled work through Hostinger's cron jobs. See [docs/hostinger.md](docs/hostinger.md).

## Layout

| Path              | What it is                                                                         |
| ----------------- | ---------------------------------------------------------------------------------- |
| `apps/web`        | The Next.js 16 app: pages, server actions and API routes (`/api/...`) in one place |
| `packages/db`     | Prisma schema, migrations, seed data and the database client                       |
| `packages/shared` | Status lists, permissions and platform defaults                                    |
| `packages/ui`     | Tailwind 4 design tokens and shadcn-style components                               |
| `packages/config` | Shared TypeScript and ESLint settings                                              |
| `infra/docker`    | Local MariaDB and Mailpit for development only                                     |

## Requirements

- Node 22.12 or newer (`.nvmrc`)
- pnpm 10 (`corepack enable`)
- Docker, for the local MariaDB and Mailpit mail catcher

## First run

```bash
cp .env.example .env
pnpm install
pnpm services:up          # MariaDB on 3306, Mailpit inbox at http://localhost:8025
pnpm db:generate
pnpm db:deploy            # apply migrations
pnpm db:seed              # permissions, plans, reserved school addresses, platform settings
pnpm dev                  # http://localhost:3000
```

Check the app with `curl http://localhost:3000/api/health`.

The seed adds no schools and no users. Every institute comes in through registration.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test                 # needs the database running
pnpm build
pnpm format:check
```

The same checks run on every push and pull request in GitHub Actions, against a real MariaDB.

## Database changes

Edit `packages/db/prisma/schema.prisma`, then run `pnpm db:migrate` to create a migration. Rules Prisma cannot express (school address format, one open subscription per institute, lowercase emails) are added by hand to the migration SQL and covered by tests in `packages/db/src/schema.test.ts`.

Money is stored in minor units (`BigInt`, e.g. paisa or cents). Fees and salaries are never overwritten: a raise adds a new dated row, and invoices and payroll use the amount in effect on their date.

## School addresses and data separation

Every school is reached at `<domain>/<slug>`. Slug rules, suggestions and the reserved list are in `packages/shared/src/slugs.ts`. `reserveSlug` in `packages/db` holds a slug safely when several registrations race for it.

School pages and APIs get school data only through `openSchool(slug)` in `apps/web/src/server/schools.ts`. It checks that the school is active and returns a database client from `scopeToTenant`, which limits every query to that school and refuses platform data. Tests in `packages/db/src/tenant-scope.test.ts` check that changing an id cannot reach another school's rows.

## Secrets

Nothing secret goes in this repository. Real values live in `.env` locally and in Hostinger's Environment Variables in production.
