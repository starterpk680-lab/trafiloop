# Trafiloop

A multi-tenant management platform for schools, academies, coaching and training centres. Each institute gets its own subdomain, its own data and its own staff accounts, after a Super Admin approves its registration.

This repository is being built in stages. The plan, data model and state machine live in the build plan doc. Stage 1 (this commit) is the foundation: no school features yet.

## Layout

| Path              | What it is                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `apps/web`        | Next.js 16 app: marketing site, school workspaces and the Super Admin console, routed by hostname |
| `apps/api`        | NestJS 12 API, served under `/api`                                                                |
| `apps/worker`     | Background jobs (BullMQ processors arrive with stage 3)                                           |
| `packages/db`     | Prisma schema, migrations and seed data                                                           |
| `packages/shared` | Status lists, permissions and platform defaults shared by every app                               |
| `packages/ui`     | Tailwind 4 design tokens and shadcn-style components                                              |
| `packages/config` | Shared TypeScript and ESLint settings                                                             |
| `infra/docker`    | Local services and production images                                                              |

## Requirements

- Node 22.12 or newer (`.nvmrc`)
- pnpm 10 (`corepack enable`)
- Docker, for PostgreSQL 16, Redis 7 and the Mailpit mail catcher

## First run

```bash
cp .env.example .env
pnpm install
pnpm services:up          # PostgreSQL, Redis, Mailpit (inbox at http://localhost:8025)
pnpm db:generate
pnpm db:deploy            # apply migrations
pnpm db:seed              # permissions, plans, reserved subdomains, platform settings
pnpm dev                  # web on :3000, API on :4000, worker
```

Check the API with `curl http://localhost:4000/api/health`.

The seed adds no schools and no users. Every institute comes in through registration.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test                 # needs PostgreSQL and Redis running
pnpm build
pnpm format:check
```

The same checks, plus Docker image builds, run on every push and pull request in GitHub Actions.

## Database changes

Edit `packages/db/prisma/schema.prisma`, then run `pnpm db:migrate` to create a migration. Rules the schema cannot express in Prisma (subdomain format, one open subscription per institute, and so on) are added by hand to the migration SQL and covered by tests in `packages/db/src/schema.test.ts`.

Money is stored in minor units (`BigInt`, e.g. paisa or cents). Fees and salaries are never overwritten: a raise adds a new dated row, and invoices and payroll use the amount in effect on their date.

## Images

```bash
docker build -f infra/docker/node.Dockerfile --build-arg APP=api -t trafiloop-api .
docker build -f infra/docker/node.Dockerfile --build-arg APP=worker -t trafiloop-worker .
docker build -f infra/docker/web.Dockerfile -t trafiloop-web .
```

Production deployment (Nginx with wildcard subdomains, Cloudflare and SSL, backups) is documented in stage 7.

## Secrets

Nothing secret goes in this repository. Real values live in `.env` on each machine, and `.env` is ignored by git.
